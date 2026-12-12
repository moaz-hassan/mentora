import {
  chatParticipantRepository,
  chatRoomRepository,
  chatMessageRepository,
} from "../../repositories/communication/chat.repository.js";
import userRepository from "../../repositories/auth/user.repository.js";
import { createNotification } from "../../services/communication/notification.service.js";
import { sanitizeHTML } from "../../utils/sanitize.util.js";
import { addMessageToCache, isRedisAvailable } from "../../caching/redis.util.js";

export const sendMessageHandler = (io, socket, connectedUsers) => {
  return async ({ roomId, message, messageType = "text", fileUrl = null }) => {
    try {
      const userId = socket.userId;
      if (!userId) {
        socket.emit("error", { message: "Socket is not authenticated" });
        return;
      }

      const participant = await chatParticipantRepository.findOne({
        room_id: roomId,
        user_id: userId,
        is_active: true,
      });

      if (!participant) {
        socket.emit("error", { message: "Not authorized to send messages in this room" });
        return;
      }

      const user = await userRepository.findById(userId);
      if (!user) {
        socket.emit("error", { message: "User not found" });
        return;
      }

      const cleanMessage =
        messageType === "text" && typeof message === "string"
          ? sanitizeHTML(message).trim()
          : message;

      const chatMessage = await chatMessageRepository.create({
        room_id: roomId,
        sender_id: userId,
        message: cleanMessage,
        message_type: messageType,
        file_url: fileUrl,
      });

      try {
        if (isRedisAvailable()) {
          await addMessageToCache(roomId, {
            id: chatMessage._id.toString(),
            room_id: roomId,
            sender_id: userId,
            message: cleanMessage,
            message_type: messageType,
            file_url: fileUrl,
            created_at: chatMessage.createdAt?.toISOString() || new Date().toISOString(),
            User: {
              id: user._id.toString(),
              first_name: user.first_name,
              last_name: user.last_name,
              email: user.email,
              role: user.role,
              profile: user.profile ? { avatar_url: user.profile.avatar_url } : null,
            },
          });
        }
      } catch (cacheError) {
        console.warn("Failed to add message to Redis cache:", cacheError.message);
      }

      const messageData = {
        id: chatMessage._id.toString(),
        roomId,
        senderId: userId,
        senderName: `${user.first_name} ${user.last_name}`,
        senderRole: user.role,
        senderAvatar: user.profile?.avatar_url,
        message: cleanMessage,
        messageType,
        fileUrl,
        createdAt: chatMessage.createdAt,
      };

      io.to(`room_${roomId}`).emit("message_received", messageData);

      const room = await chatRoomRepository.findById(roomId);
      if (room?.type === "private") {
        const otherParticipant = await chatParticipantRepository.findOne({
          room_id: roomId,
          user_id: { $ne: userId },
        });

        if (otherParticipant) {
          await createNotification({
            user_id: otherParticipant.user_id,
            type: "new_message",
            title: "New Message",
            message: `${user.first_name} sent you a message`,
            related_id: roomId,
            related_type: "chat_room",
          });

          const recipientSocketId = connectedUsers.get(otherParticipant.user_id);
          if (recipientSocketId) {
            io.to(recipientSocketId).emit("new_notification", {
              type: "new_message",
              message: `New message from ${user.first_name} ${user.last_name}`,
              roomId,
            });
          }
        }
      }
    } catch (error) {
      console.error("Send message error:", error);
      socket.emit("error", { message: "Failed to send message" });
    }
  };
};

export const typingHandler = (io, socket) => {
  return ({ roomId, isTyping }) => {
    const userId = socket.userId;
    if (!userId) return;
    socket.to(`room_${roomId}`).emit("typing_indicator", {
      roomId,
      userId,
      isTyping: Boolean(isTyping),
    });
  };
};

export const markReadHandler = (io, socket) => {
  return async ({ roomId }) => {
    try {
      const userId = socket.userId;
      if (!userId) return;

      await chatParticipantRepository.updateLastRead(roomId, userId);

      socket.to(`room_${roomId}`).emit("messages_read", {
        roomId,
        userId,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error("Mark read error:", error);
    }
  };
};
