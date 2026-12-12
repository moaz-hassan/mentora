import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/env.js";
import userRepository from "../repositories/auth/user.repository.js";
import { authenticateHandler } from "./group-chat/authenticate.handler.js";
import { joinRoomHandler, leaveRoomHandler } from "./group-chat/room.handler.js";
import { sendMessageHandler, typingHandler, markReadHandler } from "./group-chat/message.handler.js";
import { checkOnlineStatusHandler } from "./group-chat/status.handler.js";
import { disconnectHandler } from "./group-chat/disconnect.handler.js";

/**
 * Extract JWT from Socket.io handshake (`auth.token` or `Authorization: Bearer`).
 */
const extractSocketToken = (socket) => {
  const authToken = socket.handshake?.auth?.token;
  if (authToken) {
    return authToken.startsWith("Bearer ") ? authToken.slice(7) : authToken;
  }
  const header = socket.handshake?.headers?.authorization;
  if (header && header.startsWith("Bearer ")) {
    return header.slice(7);
  }
  return null;
};

export const setupChatSocket = (io) => {
  const connectedUsers = new Map();

  // Mandatory JWT handshake verification against live user state.
  io.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket);
      if (!token) {
        return next(new Error("UNAUTHENTICATED"));
      }

      const decoded = jwt.verify(token, getJwtSecret());
      const user = await userRepository.findAuthStateById(decoded.id);

      if (
        !user ||
        user.deleted_at ||
        !user.is_active ||
        !user.is_email_verified ||
        (decoded.tv ?? 0) !== (user.token_version ?? 0)
      ) {
        return next(new Error("UNAUTHORIZED"));
      }

      socket.userId = user.id;
      socket.userRole = user.role;
      next();
    } catch (error) {
      next(new Error("INVALID_TOKEN"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("authenticate", authenticateHandler(io, socket, connectedUsers));
    socket.on("join_room", joinRoomHandler(io, socket));
    socket.on("leave_room", leaveRoomHandler(io, socket));
    socket.on("send_message", sendMessageHandler(io, socket, connectedUsers));
    socket.on("typing", typingHandler(io, socket));
    socket.on("mark_read", markReadHandler(io, socket));
    socket.on("check_online_status", checkOnlineStatusHandler(io, socket, connectedUsers));
    socket.on("disconnect", disconnectHandler(io, socket, connectedUsers));
    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });
  });

  return io;
};
