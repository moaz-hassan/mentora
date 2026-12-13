"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { tutorChat } from "@/lib/apiCalls/ai/chat.apiCall";

export function useCourseStudyTutor({ courseId, currentLesson }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendStudyPrompt = useCallback(
    async (promptText, mode = "qa") => {
      const clean = String(promptText || "").trim();
      if (!clean || loading || !courseId) return;

      setMessages((prev) => [
        ...prev,
        { role: "user", content: clean, timestamp: new Date().toISOString() },
      ]);
      setInput("");
      setLoading(true);

      try {
        const res = await tutorChat({
          courseId,
          lessonId: currentLesson?.id || null,
          message: clean,
          mode,
          conversationId,
        });

        if (res?.success) {
          if (res.conversationId) setConversationId(res.conversationId);
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: res.response,
              citations: res.citations || [],
              timestamp: res.timestamp || new Date().toISOString(),
            },
          ]);
        } else {
          throw new Error(res?.message || "Unable to respond right now.");
        }
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              err?.message || "Unable to reach the AI Study Tutor right now.",
            isError: true,
            timestamp: new Date().toISOString(),
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [conversationId, courseId, currentLesson?.id, loading]
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      sendStudyPrompt(input, "qa");
    },
    [input, sendStudyPrompt]
  );

  const handleReset = useCallback(() => {
    setMessages([]);
    setConversationId(null);
  }, []);

  return {
    isOpen,
    setIsOpen,
    messages,
    input,
    setInput,
    loading,
    scrollRef,
    sendStudyPrompt,
    handleSubmit,
    handleReset,
  };
}
