"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import {
  getRagStats,
  listRagGaps,
  resolveRagGap,
  ignoreRagGap,
  listKnowledgeItems,
  createKnowledgeItem,
  deleteKnowledgeItem,
  triggerRagReindex,
  draftRagGapAnswer,
  copilotExploreOperations,
  copilotAdminChat,
  copilotReviewCourse,
} from "@/lib/apiCalls/admin/rag.apiCall";
import { analyzeCourseWithAI } from "@/lib/apiCalls/admin/courses.apiCall";

export function useAdminAiKnowledge() {
  const [activeTab, setActiveTab] = useState("gaps");
  const [stats, setStats] = useState(null);
  const [gaps, setGaps] = useState([]);
  const [knowledge, setKnowledge] = useState([]);
  const [gapStatus, setGapStatus] = useState("open");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [reindexing, setReindexing] = useState(false);

  const [resolvingGap, setResolvingGap] = useState(null);
  const [resolveAnswer, setResolveAnswer] = useState("");
  const [resolveCategory, setResolveCategory] = useState("faq");
  const [draftNote, setDraftNote] = useState("");
  const [draftingAi, setDraftingAi] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("faq");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, gapsRes, kbRes] = await Promise.all([
        getRagStats(),
        listRagGaps({ status: gapStatus, search, limit: 30 }),
        listKnowledgeItems({ limit: 50 }),
      ]);
      if (statsRes?.success) setStats(statsRes.data);
      if (gapsRes?.success) setGaps(gapsRes.data?.items || []);
      if (kbRes?.success) setKnowledge(kbRes.data?.items || []);
    } catch (err) {
      toast.error(err?.message || "Failed to load AI Knowledge data");
    } finally {
      setLoading(false);
    }
  }, [gapStatus, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAiDraftGap = useCallback(
    async (gap) => {
      const targetGap = gap || resolvingGap;
      if (!targetGap || draftingAi) return;
      setResolvingGap(targetGap);
      setDraftingAi(true);
      setDraftNote("");
      try {
        const res = await draftRagGapAnswer(targetGap.id || targetGap._id);
        if (res?.success && res.data) {
          setResolveAnswer(res.data.draftAnswer || "");
          setResolveCategory(res.data.suggestedCategory || "faq");
          setDraftNote(res.data.confidenceNote || "");
          toast.success("AI draft ready — please review before saving");
        } else {
          toast.error(res?.message || "Failed to generate AI draft");
        }
      } catch (err) {
        toast.error(err?.message || "Failed to generate AI draft");
      } finally {
        setDraftingAi(false);
      }
    },
    [draftingAi, resolvingGap]
  );

  const handleReindex = useCallback(async () => {
    setReindexing(true);
    try {
      const res = await triggerRagReindex();
      if (res?.success) {
        toast.success(
          `Re-indexed ${res.data?.totalChunks || 0} chunks (${
            res.data?.coursesIndexed || 0
          } courses + platform docs)`
        );
        await loadData();
      }
    } catch (err) {
      toast.error(err?.message || "Re-index failed (is Qdrant running?)");
    } finally {
      setReindexing(false);
    }
  }, [loadData]);

  const handleResolveSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!resolvingGap || !resolveAnswer.trim()) return;
      setSubmitting(true);
      try {
        const res = await resolveRagGap(resolvingGap.id || resolvingGap._id, {
          title: resolvingGap.question,
          answer: resolveAnswer,
          category: resolveCategory,
        });
        toast.success(res?.message || "Gap resolved & indexed into Qdrant!");
        setResolvingGap(null);
        setResolveAnswer("");
        await loadData();
      } catch (err) {
        toast.error(err?.message || "Failed to resolve gap");
      } finally {
        setSubmitting(false);
      }
    },
    [loadData, resolveAnswer, resolveCategory, resolvingGap]
  );

  const handleIgnoreGap = useCallback(
    async (gapId) => {
      try {
        await ignoreRagGap(gapId);
        toast.success("Question marked as ignored");
        await loadData();
      } catch (err) {
        toast.error(err?.message || "Failed to ignore question");
      }
    },
    [loadData]
  );

  const handleAddKnowledge = useCallback(
    async (e) => {
      e.preventDefault();
      if (!newTitle.trim() || !newContent.trim()) return;
      setSubmitting(true);
      try {
        const res = await createKnowledgeItem({
          title: newTitle,
          content: newContent,
          category: newCategory,
          source_type: "faq",
        });
        toast.success(res?.message || "Knowledge entry saved & indexed!");
        setShowAddModal(false);
        setNewTitle("");
        setNewContent("");
        await loadData();
      } catch (err) {
        toast.error(err?.message || "Failed to create knowledge entry");
      } finally {
        setSubmitting(false);
      }
    },
    [loadData, newCategory, newContent, newTitle]
  );

  const handleDeleteKnowledge = useCallback(
    async (id) => {
      try {
        await deleteKnowledgeItem(id);
        toast.success("Knowledge entry deleted");
        await loadData();
      } catch (err) {
        toast.error(err?.message || "Delete failed");
      }
    },
    [loadData]
  );

  return {
    activeTab,
    setActiveTab,
    stats,
    gaps,
    knowledge,
    gapStatus,
    setGapStatus,
    search,
    setSearch,
    loading,
    reindexing,
    resolvingGap,
    setResolvingGap,
    resolveAnswer,
    setResolveAnswer,
    resolveCategory,
    setResolveCategory,
    draftNote,
    setDraftNote,
    draftingAi,
    submitting,
    showAddModal,
    setShowAddModal,
    newTitle,
    setNewTitle,
    newContent,
    setNewContent,
    newCategory,
    setNewCategory,
    handleAiDraftGap,
    handleReindex,
    handleResolveSubmit,
    handleIgnoreGap,
    handleAddKnowledge,
    handleDeleteKnowledge,
  };
}

export function useAdminOpsExplorer(scope = "analytics") {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const runQuery = useCallback(
    async (text) => {
      const q = (text ?? question).trim();
      if (!q || loading) return;
      setQuestion(q);
      setLoading(true);
      try {
        const res = await copilotExploreOperations({ scope, question: q });
        if (res?.success) {
          setResult(res.data);
        } else {
          toast.error(res?.message || "Failed to generate briefing");
        }
      } catch (err) {
        toast.error(err?.message || "AI briefing failed");
      } finally {
        setLoading(false);
      }
    },
    [loading, question, scope]
  );

  return { open, setOpen, question, setQuestion, loading, result, runQuery };
}

export function useAdminStrategistChat() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendMessage = useCallback(
    async (text) => {
      const clean = (text ?? input).trim();
      if (!clean || loading) return;

      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: "user", content: clean },
      ]);
      setInput("");
      setLoading(true);

      try {
        const res = await copilotAdminChat({
          message: clean,
          conversationId,
          currentPage: pathname || "/dashboard/admin",
        });
        if (res?.success && res.data) {
          if (res.data.conversationId) setConversationId(res.data.conversationId);
          if (res.data.snapshot) setSnapshot(res.data.snapshot);
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              content: res.data.reply,
            },
          ]);
        } else {
          throw new Error(res?.message || "Failed to reach Admin Strategist");
        }
      } catch (err) {
        toast.error(err?.message || "Admin Strategist request failed");
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            content:
              "I couldn't complete that request right now. Please try again in a moment.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [conversationId, input, loading, pathname]
  );

  const handleReset = useCallback(() => {
    setMessages([]);
    setConversationId(null);
    setSnapshot(null);
    toast.success("Started a fresh strategy session");
  }, []);

  const handleCopy = useCallback((id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }, []);

  return {
    isOpen,
    setIsOpen,
    expanded,
    setExpanded,
    messages,
    input,
    setInput,
    loading,
    snapshot,
    copiedId,
    scrollRef,
    sendMessage,
    handleReset,
    handleCopy,
  };
}

export function useAdminCourseCardActions({ course, onAIAnalysisComplete }) {
  const [ragBrief, setRagBrief] = useState(null);
  const [loadingRagBrief, setLoadingRagBrief] = useState(false);
  const [analyzingAi, setAnalyzingAi] = useState(false);

  const handleRagReviewBrief = useCallback(
    async (e) => {
      e.stopPropagation();
      if (loadingRagBrief) return;
      setLoadingRagBrief(true);
      try {
        const res = await copilotReviewCourse(course.id);
        if (res?.success) {
          setRagBrief(res.data);
          toast.success("AI Review Brief generated");
        } else {
          toast.error(res?.message || "Failed to generate AI Review Brief");
        }
      } catch (err) {
        toast.error(err?.message || "Failed to generate AI Review Brief");
      } finally {
        setLoadingRagBrief(false);
      }
    },
    [course.id, loadingRagBrief]
  );

  const handleAnalyzeWithAI = useCallback(
    async (e) => {
      e.stopPropagation();
      if (analyzingAi) return;
      setAnalyzingAi(true);
      try {
        const result = await analyzeCourseWithAI(course.id);
        if (result?.success) {
          onAIAnalysisComplete?.(course.id, result.data);
          toast.success(result.message || "AI Analysis generated");
        } else {
          toast.error(result?.error || "Failed to generate analysis");
        }
      } catch {
        toast.error("Error generating analysis");
      } finally {
        setAnalyzingAi(false);
      }
    },
    [analyzingAi, course.id, onAIAnalysisComplete]
  );

  return {
    ragBrief,
    setRagBrief,
    loadingRagBrief,
    analyzingAi,
    handleRagReviewBrief,
    handleAnalyzeWithAI,
  };
}
