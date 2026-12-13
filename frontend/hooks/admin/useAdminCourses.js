"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  getAdminCourses,
  getPendingCourses,
  approveCourse,
  rejectCourse,
  deleteCourse,
  getCourseDetails,
  toggleFeatured,
} from "@/lib/apiCalls/admin/courses.apiCall";
import {
  copilotReviewCourse,
  copilotReviewChapter,
} from "@/lib/apiCalls/admin/rag.apiCall";

export function useAdminCoursesManagement() {
  const [activeTab, setActiveTab] = useState("pending");
  const [viewMode, setViewMode] = useState("list");
  const [previewCourse, setPreviewCourse] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [action, setAction] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [search, setSearch] = useState("");

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const result =
        activeTab === "pending"
          ? await getPendingCourses()
          : await getAdminCourses();
      if (result?.success) {
        setCourses(result.data?.data || result.data || []);
      } else {
        toast.error(result?.error || "Failed to fetch courses");
        setCourses([]);
      }
    } catch {
      toast.error("Failed to fetch courses");
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleApprove = useCallback(
    async (courseId) => {
      try {
        const result = await approveCourse(courseId);
        if (result?.success) {
          toast.success(result.message || "Course approved successfully");
          setCourses((prev) => prev.filter((c) => c.id !== courseId));
          setShowModal(false);
          setSelectedCourse(null);
          if (viewMode === "preview") setViewMode("list");
        } else {
          toast.error(result?.error || "Failed to approve course");
        }
      } catch {
        toast.error("Failed to approve course");
      }
    },
    [viewMode]
  );

  const handleReject = useCallback(
    async (courseId) => {
      if (rejectionReason.length < 10) {
        toast.error("Rejection reason must be at least 10 characters");
        return;
      }
      try {
        const result = await rejectCourse(courseId, rejectionReason);
        if (result?.success) {
          toast.success(result.message || "Course rejected");
          setCourses((prev) => prev.filter((c) => c.id !== courseId));
          setShowModal(false);
          setSelectedCourse(null);
          setRejectionReason("");
          if (viewMode === "preview") setViewMode("list");
        } else {
          toast.error(result?.error || "Failed to reject course");
        }
      } catch {
        toast.error("Failed to reject course");
      }
    },
    [rejectionReason, viewMode]
  );

  const handleDelete = useCallback(async (courseId) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      const result = await deleteCourse(courseId);
      if (result?.success) {
        toast.success(result.message || "Course deleted successfully");
        setCourses((prev) => prev.filter((c) => c.id !== courseId));
      } else {
        toast.error(result?.error || "Failed to delete course");
      }
    } catch {
      toast.error("Failed to delete course");
    }
  }, []);

  const handlePreview = useCallback(async (courseId) => {
    setLoading(true);
    try {
      const result = await getCourseDetails(courseId);
      if (result?.success) {
        setPreviewCourse(result.data?.data || result.data);
        setViewMode("preview");
      } else {
        toast.error(result?.error || "Failed to load course details");
      }
    } catch {
      toast.error("Failed to load course details");
    } finally {
      setLoading(false);
    }
  }, []);

  const openModal = useCallback((course, actionType) => {
    setSelectedCourse(course);
    setAction(actionType);
    setShowModal(true);
  }, []);

  const handleModalClose = useCallback((open) => {
    if (!open) {
      setShowModal(false);
      setSelectedCourse(null);
      setRejectionReason("");
    }
  }, []);

  const handleAIAnalysisComplete = useCallback((courseId, analysisData) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId ? { ...c, ai_analysis: analysisData } : c
      )
    );
  }, []);

  const handleToggleFeatured = useCallback(async (courseId, isFeatured) => {
    try {
      const result = await toggleFeatured(courseId);
      if (result?.success) {
        toast.success(
          result.message ||
            (isFeatured
              ? "Course marked as featured"
              : "Course removed from featured")
        );
        setCourses((prev) =>
          prev.map((c) =>
            c.id === courseId ? { ...c, is_featured: isFeatured } : c
          )
        );
      } else {
        toast.error(result?.error || "Failed to update featured status");
      }
    } catch {
      toast.error("Failed to update featured status");
    }
  }, []);

  return {
    activeTab,
    setActiveTab,
    viewMode,
    setViewMode,
    previewCourse,
    courses,
    loading,
    selectedCourse,
    showModal,
    action,
    rejectionReason,
    setRejectionReason,
    search,
    setSearch,
    fetchCourses,
    handleApprove,
    handleReject,
    handleDelete,
    handlePreview,
    openModal,
    handleModalClose,
    handleAIAnalysisComplete,
    handleToggleFeatured,
  };
}

export function useAdminPendingCourses() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [action, setAction] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [aiBriefs, setAiBriefs] = useState({});
  const [loadingBriefId, setLoadingBriefId] = useState(null);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPendingCourses();
      if (res?.success) {
        setCourses(res.data?.data || res.data || []);
      }
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  const handleRequestAiBrief = useCallback(async (courseId) => {
    setLoadingBriefId(courseId);
    try {
      const res = await copilotReviewCourse(courseId);
      if (res?.success) {
        setAiBriefs((prev) => ({ ...prev, [courseId]: res.data }));
        toast.success("AI Review Brief generated");
      } else {
        toast.error(res?.message || "Failed to generate AI brief");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to generate AI brief");
    } finally {
      setLoadingBriefId(null);
    }
  }, []);

  const dismissAiBrief = useCallback((courseId) => {
    setAiBriefs((prev) => {
      const next = { ...prev };
      delete next[courseId];
      return next;
    });
  }, []);

  const handleApprove = useCallback(async (courseId) => {
    try {
      const res = await approveCourse(courseId);
      if (res?.success) {
        toast.success("Course approved");
        setCourses((prev) => prev.filter((c) => c.id !== courseId));
        setShowModal(false);
        setSelectedCourse(null);
      } else {
        toast.error(res?.error || "Failed to approve course");
      }
    } catch {
      toast.error("Failed to approve course");
    }
  }, []);

  const handleReject = useCallback(
    async (courseId) => {
      if (rejectionReason.length < 10) {
        toast.error("Rejection reason must be at least 10 characters");
        return;
      }
      try {
        const res = await rejectCourse(courseId, rejectionReason);
        if (res?.success) {
          toast.success("Course rejected");
          setCourses((prev) => prev.filter((c) => c.id !== courseId));
          setShowModal(false);
          setSelectedCourse(null);
          setRejectionReason("");
        } else {
          toast.error(res?.error || "Failed to reject course");
        }
      } catch {
        toast.error("Failed to reject course");
      }
    },
    [rejectionReason]
  );

  const openModal = useCallback((course, actionType) => {
    setSelectedCourse(course);
    setAction(actionType);
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setSelectedCourse(null);
    setRejectionReason("");
  }, []);

  return {
    courses,
    selectedCourse,
    showModal,
    action,
    rejectionReason,
    setRejectionReason,
    loading,
    aiBriefs,
    loadingBriefId,
    handleRequestAiBrief,
    dismissAiBrief,
    handleApprove,
    handleReject,
    openModal,
    closeModal,
  };
}

export function useAdminPendingChapters() {
  const [chapters, setChapters] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedCourse, setExpandedCourse] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [aiBriefs, setAiBriefs] = useState({});
  const [loadingBriefId, setLoadingBriefId] = useState(null);

  useEffect(() => {
    setChapters({});
    setLoading(false);
  }, []);

  const handleRequestChapterBrief = useCallback(async (chapterId) => {
    setLoadingBriefId(chapterId);
    try {
      const res = await copilotReviewChapter(chapterId);
      if (res?.success) {
        setAiBriefs((prev) => ({ ...prev, [chapterId]: res.data }));
        toast.success("Chapter AI Review Brief generated");
      } else {
        toast.error(res?.message || "Failed to generate AI brief");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to generate AI brief");
    } finally {
      setLoadingBriefId(null);
    }
  }, []);

  const dismissAiBrief = useCallback((chapterId) => {
    setAiBriefs((prev) => {
      const next = { ...prev };
      delete next[chapterId];
      return next;
    });
  }, []);

  const handleReviewClick = useCallback((chapter, courseInfo, action) => {
    setSelectedChapter({ ...chapter, courseInfo });
    setReviewAction(action);
    setShowReviewModal(true);
    setRejectionReason("");
  }, []);

  const handleSubmitReview = useCallback(async () => {
    if (reviewAction === "reject" && rejectionReason.trim().length < 10) {
      toast.error("Rejection reason must be at least 10 characters");
      return;
    }
    setSubmitting(true);
    try {
      const updated = { ...chapters };
      const courseId = selectedChapter.courseInfo.course_id;
      updated[courseId].chapters = updated[courseId].chapters.filter(
        (ch) => ch.id !== selectedChapter.id
      );
      if (updated[courseId].chapters.length === 0) delete updated[courseId];
      setChapters(updated);
      setShowReviewModal(false);
      setSelectedChapter(null);
      setRejectionReason("");
    } finally {
      setSubmitting(false);
    }
  }, [chapters, rejectionReason, reviewAction, selectedChapter]);

  const toggleCourse = useCallback((courseId) => {
    setExpandedCourse((prev) => (prev === courseId ? null : courseId));
  }, []);

  const totalPendingChapters = Object.values(chapters).reduce(
    (sum, course) => sum + course.chapters.length,
    0
  );

  return {
    chapters,
    loading,
    expandedCourse,
    selectedChapter,
    showReviewModal,
    setShowReviewModal,
    reviewAction,
    rejectionReason,
    setRejectionReason,
    submitting,
    aiBriefs,
    loadingBriefId,
    totalPendingChapters,
    handleRequestChapterBrief,
    dismissAiBrief,
    handleReviewClick,
    handleSubmitReview,
    toggleCourse,
  };
}
