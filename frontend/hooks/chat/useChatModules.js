"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { io } from "socket.io-client";
import { toast } from "sonner";
import {
  getMessagesWithCursor,
  sendMessage as sendMessageApi,
} from "@/lib/apiCalls/chat/chatMessages.apiCall";
import {
  getUserChatRooms,
  getRoomMessages,
} from "@/lib/apiCalls/chat/chat.apiCall";
import { initiatePrivateChat } from "@/lib/apiCalls/chat/initiatePrivateChat";
import { useSocket } from "@/hooks/useSocket";
import useAuthStore from "@/store/authStore";
import { getStorageItem } from "@/lib/utils/storage";

export function useChatWindow({ roomId, currentUser, token }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [nextCursor, setNextCursor] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  const loadMessages = useCallback(
    async (cursor = null) => {
      try {
        if (cursor) setLoadingMore(true);
        else setLoading(true);
        const result = await getMessagesWithCursor(roomId, cursor);
        if (result?.success) {
          setMessages((prev) =>
            cursor ? [...prev, ...result.messages] : result.messages
          );
          setHasMore(result.hasMore);
          setNextCursor(result.nextCursor);
          if (!cursor) setFromCache(result.fromCache);
        }
      } catch {
        setError("Failed to load messages");
      } finally {
        setLoading(false);
        setLoadingMore(false);
        if (!cursor && messagesEndRef.current) {
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
          }, 100);
        }
      }
    },
    [roomId]
  );

  useEffect(() => {
    loadMessages(null);
    if (!token) return undefined;

    socketRef.current = io(
      process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000",
      {
        auth: { token },
        transports: ["websocket"],
      }
    );

    socketRef.current.on("connect", () => {
      setIsConnected(true);
      socketRef.current?.emit("join_room", { roomId });
    });

    socketRef.current.on("disconnect", () => {
      setIsConnected(false);
    });

    socketRef.current.on("message_received", (newMessage) => {
      if (newMessage.roomId === roomId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMessage.id)) return prev;
          return [newMessage, ...prev];
        });
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [loadMessages, roomId, token]);

  const loadMoreMessages = useCallback(() => {
    if (hasMore && !loadingMore && nextCursor) {
      loadMessages(nextCursor);
    }
  }, [hasMore, loadMessages, loadingMore, nextCursor]);

  const handleSendMessage = useCallback(
    async (text) => {
      const tempId = `temp-${Date.now()}`;
      const optimisticMessage = {
        id: tempId,
        roomId,
        sender_id: currentUser.id,
        senderName: `${currentUser.first_name} ${currentUser.last_name}`,
        senderAvatar: currentUser.avatar_url,
        message: text,
        created_at: new Date().toISOString(),
        isOptimistic: true,
      };

      setMessages((prev) => [optimisticMessage, ...prev]);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 0);

      try {
        await sendMessageApi(roomId, { message: text, message_type: "text" });
      } catch {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        toast.error("Failed to send message. Please try again.");
      }
    },
    [currentUser, roomId]
  );

  return {
    messages,
    loading,
    error,
    hasMore,
    loadingMore,
    fromCache,
    isConnected,
    messagesEndRef,
    loadMessages,
    loadMoreMessages,
    handleSendMessage,
  };
}

export function useChatListSidebar(basePath = "/chats") {
  const router = useRouter();
  const params = useParams();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const { socket, isConnected } = useSocket();
  const { user } = useAuthStore();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await getUserChatRooms();
        if (!cancelled && response?.success) {
          setChats(response.data || []);
        }
      } catch {
        // Handled gracefully
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isConnected || !socket) return undefined;

    const handleMessage = (data) => {
      setChats((prevChats) =>
        prevChats.map((chat) => {
          if (chat.id !== data.roomId) return chat;
          const isCurrentChat = params.chatId === chat.id;
          return {
            ...chat,
            lastMessage: {
              content: data.message,
              createdAt: data.createdAt,
            },
            unreadCount:
              isCurrentChat || data.senderId === user?.id
                ? 0
                : (chat.unreadCount || 0) + 1,
          };
        })
      );
    };

    const handleMessagesRead = (data) => {
      if (data.userId === user?.id) {
        setChats((prevChats) =>
          prevChats.map((chat) =>
            chat.id === data.roomId ? { ...chat, unreadCount: 0 } : chat
          )
        );
      }
    };

    socket.on("message_received", handleMessage);
    socket.on("messages_read", handleMessagesRead);
    return () => {
      socket.off("message_received", handleMessage);
      socket.off("messages_read", handleMessagesRead);
    };
  }, [isConnected, socket, params.chatId, user?.id]);

  const filteredChats = useMemo(
    () =>
      chats.filter((chat) =>
        chat.name?.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [chats, searchQuery]
  );

  const handleChatClick = useCallback(
    (chatId) => {
      router.push(`${basePath}/${chatId}`);
    },
    [basePath, router]
  );

  return {
    params,
    loading,
    searchQuery,
    setSearchQuery,
    filteredChats,
    handleChatClick,
  };
}

export function useChatRoom(chatId) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [lastReadAt, setLastReadAt] = useState(null);
  const [initialScrollDone, setInitialScrollDone] = useState(false);

  const messagesEndRef = useRef(null);
  const { user } = useAuthStore();
  const { socket, isConnected, joinRoom, leaveRoom, sendMessage } = useSocket();

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setInitialScrollDone(false);
    (async () => {
      try {
        const response = await getRoomMessages(chatId);
        if (!cancelled && response?.success) {
          setMessages(response.data || []);
          setLastReadAt(response.lastReadAt || null);
        }
      } catch {
        // Handled gracefully
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chatId]);

  useEffect(() => {
    if (!isConnected || !chatId || !socket) return undefined;

    joinRoom(chatId);
    socket.emit("mark_read", { roomId: chatId, userId: user?.id });

    const handleMessage = (data) => {
      if (data.roomId !== chatId) return;
      socket.emit("mark_read", { roomId: chatId, userId: user?.id });

      setMessages((prev) => {
        if (prev.some((m) => m.id === data.id)) return prev;
        const parts = String(data.senderName || "").split(" ");
        return [
          ...prev,
          {
            id: data.id,
            room_id: data.roomId,
            sender_id: data.senderId,
            message: data.message,
            created_at: data.createdAt,
            User: {
              id: data.senderId,
              first_name: parts[0] || "",
              last_name: parts.slice(1).join(" "),
              role: data.senderRole,
              Profile: { avatar_url: data.senderAvatar },
            },
          },
        ];
      });

      if (data.senderId === user?.id) {
        setTimeout(scrollToBottom, 100);
      }
    };

    socket.on("message_received", handleMessage);
    return () => {
      leaveRoom(chatId);
      socket.off("message_received", handleMessage);
    };
  }, [isConnected, chatId, joinRoom, leaveRoom, socket, user?.id, scrollToBottom]);

  useEffect(() => {
    if (messages.length > 0 && !initialScrollDone && !loading) {
      if (!lastReadAt) {
        scrollToBottom();
      } else {
        const idx = messages.findIndex(
          (msg) =>
            new Date(msg.created_at) > new Date(lastReadAt) &&
            msg.sender_id !== user?.id
        );
        const el =
          idx !== -1 ? document.getElementById(`msg-${messages[idx].id}`) : null;
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        else scrollToBottom();
      }
      setInitialScrollDone(true);
    }
  }, [messages, initialScrollDone, loading, lastReadAt, user?.id, scrollToBottom]);

  const handleSend = useCallback(
    async (e) => {
      e.preventDefault();
      if (!newMessage.trim()) return;
      if (!isConnected) {
        toast.error("Connection lost. Reconnecting...");
        return;
      }
      sendMessage(chatId, newMessage);
      setNewMessage("");
    },
    [chatId, isConnected, newMessage, sendMessage]
  );

  return {
    user,
    messages,
    newMessage,
    setNewMessage,
    loading,
    isConnected,
    messagesEndRef,
    handleSend,
  };
}

export function useMessageInstructor({ instructorId, courseId }) {
  const router = useRouter();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleMessageInstructor = useCallback(async () => {
    if (!instructorId) {
      toast.error("Instructor information not available");
      return;
    }

    setLoading(true);
    try {
      const result = await initiatePrivateChat(instructorId, courseId);
      if (result?.success) {
        const userRole =
          user?.role || getStorageItem("user_role", "student") || "student";
        router.push(`/dashboard/${userRole}/messages`);
      } else {
        toast.error(result?.error || "Failed to start chat. Please try again.");
      }
    } catch {
      toast.error("Failed to start chat. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [courseId, instructorId, router, user?.role]);

  return { loading, handleMessageInstructor };
}
