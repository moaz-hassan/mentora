"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import chat, { submitChatFeedback } from "@/lib/apiCalls/ai/chat.apiCall";
import getExamples from "@/lib/apiCalls/ai/getExamples.apiCall";
import useAuthStore from "@/store/authStore";
import {
  getSessionItem,
  setSessionItem,
  removeSessionItem,
} from "@/lib/utils/storage";

const HIDDEN_ROUTES = [
  "/login",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
];

const STORAGE_KEY = "mentora_advisor_session_v1";

export function useFloatingAdvisor() {
  const pathname = usePathname() || "/";
  const { user } = useAuthStore();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    const saved = getSessionItem(STORAGE_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.messages)) setMessages(parsed.messages);
      if (parsed.conversationId) setConversationId(parsed.conversationId);
    } catch {
      // Ignore invalid JSON
    }
  }, []);

  useEffect(() => {
    setSessionItem(
      STORAGE_KEY,
      JSON.stringify({ messages: messages.slice(-20), conversationId })
    );
  }, [messages, conversationId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const isHidden =
    HIDDEN_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    ) || /^\/enrollments\/[^/]+/.test(pathname);

  const handleReset = useCallback(() => {
    setMessages([]);
    setConversationId(null);
    removeSessionItem(STORAGE_KEY);
  }, []);

  const handleFeedback = useCallback(async (msgIndex, logId, value) => {
    if (!logId) return;
    setMessages((prev) =>
      prev.map((m, idx) => (idx === msgIndex ? { ...m, feedback: value } : m))
    );
    try {
      await submitChatFeedback(logId, value);
    } catch {
      // Keep optimistic UI
    }
  }, []);

  const sendMessage = useCallback(
    async (textToSend) => {
      const clean = String(textToSend || "").trim();
      if (!clean || loading) return;

      setMessages((prev) => [
        ...prev,
        { role: "user", content: clean, timestamp: new Date().toISOString() },
      ]);
      setInput("");
      setLoading(true);

      try {
        const data = await chat(
          clean,
          { page: pathname, role: user?.role || "guest" },
          conversationId
        );

        if (data?.success) {
          if (data.conversationId) setConversationId(data.conversationId);
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: data.response,
              courses: data.courses || [],
              sources: data.sources || [],
              logId: data.logId || null,
              feedback: null,
              timestamp: data.timestamp || new Date().toISOString(),
            },
          ]);
        } else {
          throw new Error(data?.error || "Unable to respond right now.");
        }
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              err?.message ||
              "Sorry, I couldn't reach the Mentora Advisor right now. Please try again in a moment.",
            isError: true,
            timestamp: new Date().toISOString(),
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [conversationId, loading, pathname, user?.role]
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      sendMessage(input);
    },
    [input, sendMessage]
  );

  return {
    user,
    isHidden,
    isOpen,
    setIsOpen,
    messages,
    input,
    setInput,
    loading,
    scrollRef,
    handleReset,
    handleFeedback,
    sendMessage,
    handleSubmit,
  };
}

export function useAiChatInterface({ userRole, contextType, contextData }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [exampleQuestions, setExampleQuestions] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    let cancelled = false;
    (async () => {
      try {
        const data = await getExamples();
        if (!cancelled && data?.success) {
          setExampleQuestions(data.examples || []);
        }
      } catch {
        // Non-blocking
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userRole]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(
    async (messageText) => {
      if (!messageText?.trim()) return;
      setMessages((prev) => [
        ...prev,
        { role: "user", content: messageText, timestamp: new Date() },
      ]);
      setInput("");
      setLoading(true);
      try {
        const data = await chat(messageText, {
          page: contextType,
          data: contextData,
        });
        if (data?.success) {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: data.response,
              timestamp: new Date(data.timestamp || Date.now()),
            },
          ]);
        } else {
          throw new Error(data?.error || "Failed to get response");
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Sorry, I encountered an error. Please try again.",
            timestamp: new Date(),
            isError: true,
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [contextData, contextType]
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      sendMessage(input);
    },
    [input, sendMessage]
  );

  return {
    messages,
    input,
    setInput,
    loading,
    exampleQuestions,
    messagesEndRef,
    inputRef,
    sendMessage,
    handleSubmit,
  };
}
