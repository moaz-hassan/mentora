import { chatParticipantRepository } from "../../repositories/communication/chat.repository.js";

/**
 * Always derives userId from the JWT-authenticated `socket.userId`,
 * never trusting client-supplied `{ userId }`.
 */
export const authenticateHandler = (io, socket, connectedUsers) => {
  return async () => {
    try {
      const userId = socket.userId;
      if (!userId) {
        socket.emit("error", { message: "Socket is not authenticated" });
        return;
      }

      const participants = await chatParticipantRepository.findByUser(userId);
      const roomIds = participants.map((participant) => participant.room_id);

      connectedUsers.set(userId, socket.id);

      roomIds.forEach((roomId) => {
        socket.join(`room_${roomId}`);
      });

      socket.emit("authenticated", {
        success: true,
        rooms: roomIds,
      });
    } catch (error) {
      console.error("Authentication error:", error);
      socket.emit("error", { message: "Authentication failed" });
    }
  };
};
