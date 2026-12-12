import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";
import Cookies from "js-cookie";
import { getApiBaseUrl } from "@/lib/utils/apiHelpers";
import useAuthStore from "@/store/authStore";

const SOCKET_URL = getApiBaseUrl();

export const useSocket = () => {
  const socketRef = useRef(null);
  const [socketInstance, setSocketInstance] = useState(null);
  const { user, isAuthenticated } = useAuthStore();
  const userId = user?.id || null;
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !userId) return;

    const token =
      Cookies.get("authToken") ||
      (typeof window !== "undefined"
        ? localStorage.getItem("authToken") || localStorage.getItem("token")
        : null);

    if (!token) return;

    const client = io(SOCKET_URL, {
      transports: ["websocket"],
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = client;
    setSocketInstance(client);

    client.on("connect", () => {
      setIsConnected(true);
      client.emit("authenticate");
    });

    client.on("disconnect", () => {
      setIsConnected(false);
    });

    client.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
      setIsConnected(false);
    });

    client.on("error", (error) => {
      console.error("Socket error:", error);
    });

    return () => {
      client.removeAllListeners();
      client.disconnect();
      socketRef.current = null;
      setSocketInstance(null);
      setIsConnected(false);
    };
  }, [isAuthenticated, userId]);

  const joinRoom = useCallback(
    (roomId) => {
      if (socketRef.current && isConnected) {
        socketRef.current.emit("join_room", { roomId });
      }
    },
    [isConnected]
  );

  const leaveRoom = useCallback(
    (roomId) => {
      if (socketRef.current && isConnected) {
        socketRef.current.emit("leave_room", { roomId });
      }
    },
    [isConnected]
  );

  const sendMessage = useCallback(
    (roomId, message, type = "text", fileUrl = null) => {
      if (socketRef.current && isConnected) {
        socketRef.current.emit("send_message", {
          roomId,
          message,
          messageType: type,
          fileUrl,
        });
      }
    },
    [isConnected]
  );

  return {
    socket: socketInstance,
    isConnected,
    joinRoom,
    leaveRoom,
    sendMessage,
  };
};
