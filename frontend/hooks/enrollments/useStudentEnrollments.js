"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getMyEnrollments } from "@/lib/apiCalls/enrollments/enrollment.service";
import {
  generateCertificate,
  checkCertificateExists,
} from "@/lib/apiCalls/certificates/certificate.service";
import { joinChat } from "@/lib/apiCalls/chat/chat.apiCall";

function isEnrollmentCompleted(e) {
  return (
    e.progress === 100 ||
    e.progress?.completionPercentage === 100 ||
    Boolean(e.completed_at)
  );
}

export function useMyEnrollments() {
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("recent");
  const [statusTab, setStatusTab] = useState("all");
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await getMyEnrollments();
        if (cancelled) return;
        if (response?.success) {
          setEnrollments(response.data || []);
        } else {
          toast.error(response?.message || "Failed to fetch enrollments");
        }
      } catch {
        if (!cancelled) {
          toast.error("An error occurred while fetching enrollments");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const completedCount = useMemo(
    () => enrollments.filter(isEnrollmentCompleted).length,
    [enrollments]
  );
  const inProgressCount = enrollments.length - completedCount;

  const filteredEnrollments = useMemo(
    () =>
      enrollments
        .filter((enrollment) => {
          const matchesSearch = enrollment.Course?.title
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase());
          const completed = isEnrollmentCompleted(enrollment);
          if (statusTab === "completed") return matchesSearch && completed;
          if (statusTab === "in-progress") return matchesSearch && !completed;
          return matchesSearch;
        })
        .sort((a, b) => {
          if (filter === "recent") {
            const dateA = new Date(
              a.progress?.lastAccessed || a.updated_at || 0
            );
            const dateB = new Date(
              b.progress?.lastAccessed || b.updated_at || 0
            );
            return dateB - dateA;
          }
          if (filter === "title") {
            return (a.Course?.title || "").localeCompare(b.Course?.title || "");
          }
          return 0;
        }),
    [enrollments, filter, searchQuery, statusTab]
  );

  return {
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    filter,
    setFilter,
    statusTab,
    setStatusTab,
    enrollments,
    loading,
    completedCount,
    inProgressCount,
    filteredEnrollments,
  };
}

export function useCertificateButton({ courseId, completionPercentage }) {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [certificate, setCertificate] = useState(null);

  useEffect(() => {
    if (completionPercentage !== 100 || !courseId) {
      setIsChecking(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await checkCertificateExists(courseId);
        if (!cancelled && res?.success && res.exists) {
          setCertificate(res.data);
        }
      } catch {
        // Non-blocking
      } finally {
        if (!cancelled) setIsChecking(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [courseId, completionPercentage]);

  const handleGenerateCertificate = useCallback(async () => {
    setIsGenerating(true);
    try {
      const response = await generateCertificate(courseId);
      if (response?.success) {
        toast.success("Certificate generated successfully!");
        setCertificate(response.data);
        router.push(`/certificates/${response.data.id}`);
      } else {
        toast.error(response?.message || "Failed to generate certificate");
      }
    } catch {
      toast.error("An error occurred while generating the certificate");
    } finally {
      setIsGenerating(false);
    }
  }, [courseId, router]);

  return {
    isGenerating,
    isChecking,
    certificate,
    handleGenerateCertificate,
  };
}

export function useCourseHeaderActions({ courseId, chatMembership }) {
  const router = useRouter();
  const [joinLoading, setJoinLoading] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);

  const handleJoinChat = useCallback(async () => {
    if (!courseId) return;
    if (chatMembership?.isMember && chatMembership?.roomId) {
      router.push(`/chats/${chatMembership.roomId}`);
      return;
    }

    setJoinLoading(true);
    try {
      const response = await joinChat(courseId);
      if (response?.success) {
        router.push(`/chats/${response.data.room_id}`);
      } else {
        toast.error(response?.message || "Failed to join chat");
      }
    } catch {
      toast.error("An error occurred while joining the chat");
    } finally {
      setJoinLoading(false);
    }
  }, [chatMembership?.isMember, chatMembership?.roomId, courseId, router]);

  const handleRatingSuccess = useCallback(() => {
    toast.success("Thank you for your rating!");
  }, []);

  return {
    joinLoading,
    showRatingModal,
    openRatingModal: () => setShowRatingModal(true),
    closeRatingModal: () => setShowRatingModal(false),
    handleJoinChat,
    handleRatingSuccess,
  };
}
