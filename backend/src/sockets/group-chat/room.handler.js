import {
  chatParticipantRepository,
  chatRoomRepository,
} from "../../repositories/communication/chat.repository.js";

export const joinRoomHandler = (io, socket) => {
  return async ({ roomId }) => {
    try {
      const userId = socket.userId;
      if (!userId) {
        socket.emit("error", { message: "Socket is not authenticated" });
        return;
      }

      const participant = await chatParticipantRepository.findOne({
        room_id: roomId,
        user_id: userId,
      });

      if (!participant) {
        socket.emit("error", { message: "Not authorized to join this room" });
        return;
      }

      socket.join(`room_${roomId}`);

      const room = await chatRoomRepository.findById(roomId);

      socket.emit("room_joined", {
        roomId,
        roomName: room?.name,
        roomType: room?.type,
      });

      socket.to(`room_${roomId}`).emit("user_joined", {
        roomId,
        userId,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error("Join room error:", error);
      socket.emit("error", { message: "Failed to join room" });
    }
  };
};

export const leaveRoomHandler = (io, socket) => {
  return async ({ roomId }) => {
    try {
      const userId = socket.userId;
      if (!userId) return;

      socket.leave(`room_${roomId}`);

      socket.to(`room_${roomId}`).emit("user_left", {
        roomId,
        userId,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error("Leave room error:", error);
    }
  };
};
