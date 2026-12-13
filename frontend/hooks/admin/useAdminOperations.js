"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { instructorsAPI } from "@/lib/apiCalls/admin/instructors.apiCall";
import { copilotEvaluateInstructor } from "@/lib/apiCalls/admin/rag.apiCall";
import * as logsAPI from "@/lib/apiCalls/admin/logs.apiCall";
import * as notificationsAPI from "@/lib/apiCalls/admin/notifications.apiCall";
import { settingsAPI } from "@/lib/apiCalls/admin/settings.apiCall";

export function useAdminInstructors() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [instructors, setInstructors] = useState([]);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [instructorDetails, setInstructorDetails] = useState(null);
  const [instructorAnalytics, setInstructorAnalytics] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [aiEvaluation, setAiEvaluation] = useState(null);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);

  const fetchInstructors = useCallback(async () => {
    try {
      const res = await instructorsAPI.getAll();
      if (res?.success) setInstructors(res.data?.instructors || []);
    } catch {
      toast.error("Failed to load instructors");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchInstructors();
  }, [fetchInstructors]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchInstructors();
    toast.success("Instructors refreshed");
  }, [fetchInstructors]);

  const handleViewDetails = useCallback(async (instructor) => {
    setSelectedInstructor(instructor);
    setAiEvaluation(null);
    setDetailDialogOpen(true);
    setLoadingDetails(true);
    try {
      const [detailsRes, analyticsRes] = await Promise.all([
        instructorsAPI.getById(instructor.id),
        instructorsAPI.getAnalytics(instructor.id),
      ]);
      if (detailsRes?.success) setInstructorDetails(detailsRes.data);
      if (analyticsRes?.success) setInstructorAnalytics(analyticsRes.data);
    } catch {
      toast.error("Failed to load instructor details");
    } finally {
      setLoadingDetails(false);
    }
  }, []);

  const handleEvaluateWithAI = useCallback(async () => {
    if (!selectedInstructor || loadingEvaluation) return;
    setLoadingEvaluation(true);
    try {
      const res = await copilotEvaluateInstructor(selectedInstructor.id);
      if (res?.success) {
        setAiEvaluation(res.data);
        toast.success("AI Evaluation generated");
      } else {
        toast.error(res?.message || "Failed to generate AI evaluation");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to generate AI evaluation");
    } finally {
      setLoadingEvaluation(false);
    }
  }, [loadingEvaluation, selectedInstructor]);

  const handleStatusChange = useCallback(async () => {
    if (!selectedInstructor) return;
    setUpdatingStatus(true);
    try {
      const newStatus =
        selectedInstructor.status === "active" ? "suspended" : "active";
      const res = await instructorsAPI.updateStatus(
        selectedInstructor.id,
        newStatus
      );
      if (res?.success) {
        toast.success(
          newStatus === "active"
            ? "Instructor activated successfully"
            : "Instructor suspended successfully"
        );
        setStatusDialogOpen(false);
        setSelectedInstructor(null);
        fetchInstructors();
      }
    } catch (error) {
      toast.error(error?.message || "Failed to update instructor status");
    } finally {
      setUpdatingStatus(false);
    }
  }, [fetchInstructors, selectedInstructor]);

  const openStatusDialog = useCallback((instructor) => {
    setSelectedInstructor(instructor);
    setStatusDialogOpen(true);
  }, []);

  const totalInstructors = instructors.length;
  const activeInstructors = instructors.filter(
    (i) => i.status === "active"
  ).length;
  const totalRevenue = instructors.reduce(
    (sum, i) => sum + (i.totalRevenue || 0),
    0
  );
  const totalStudents = instructors.reduce(
    (sum, i) => sum + (i.totalStudents || 0),
    0
  );

  return {
    loading,
    refreshing,
    instructors,
    detailDialogOpen,
    setDetailDialogOpen,
    statusDialogOpen,
    setStatusDialogOpen,
    selectedInstructor,
    instructorDetails,
    instructorAnalytics,
    loadingDetails,
    updatingStatus,
    aiEvaluation,
    loadingEvaluation,
    totalInstructors,
    activeInstructors,
    totalRevenue,
    totalStudents,
    handleRefresh,
    handleViewDetails,
    handleEvaluateWithAI,
    handleStatusChange,
    openStatusDialog,
  };
}

export function useAdminLogs() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("audit");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [paymentLogs, setPaymentLogs] = useState([]);
  const [enrollmentLogs, setEnrollmentLogs] = useState([]);
  const [errorLogs, setErrorLogs] = useState([]);
  const [activityTrend, setActivityTrend] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      const [analyticsRes, auditRes, paymentsRes, enrollmentsRes, errorsRes] =
        await Promise.all([
          logsAPI.getAnalytics(),
          logsAPI.getAudit({ limit: 100 }),
          logsAPI.getPayments({ limit: 100 }),
          logsAPI.getEnrollments({ limit: 100 }),
          logsAPI.getErrors({ limit: 100 }),
        ]);

      if (analyticsRes?.success) {
        setAnalytics(analyticsRes.data);
        setActivityTrend(analyticsRes.data?.activityTrend || []);
      }
      if (auditRes?.success) setAuditLogs(auditRes.data?.logs || []);
      if (paymentsRes?.success) setPaymentLogs(paymentsRes.data?.logs || []);
      if (enrollmentsRes?.success)
        setEnrollmentLogs(enrollmentsRes.data?.logs || []);
      if (errorsRes?.success) setErrorLogs(errorsRes.data?.logs || []);
    } catch {
      toast.error("Failed to load logs");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    toast.success("Logs refreshed");
  }, [fetchData]);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) {
      toast.error("Please enter a search query");
      return;
    }
    setLoading(true);
    try {
      const res = await logsAPI.search({ q: searchQuery });
      if (res?.success) {
        const results = res.data?.results || [];
        toast.success(`Found ${results.length} results`);
      }
    } catch {
      toast.error("Search failed");
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  const handleExport = useCallback(
    async (format) => {
      try {
        await logsAPI.export({ format, logType: activeTab });
        toast.success(`Export started - ${format.toUpperCase()}`);
      } catch {
        toast.error("Export failed");
      }
    },
    [activeTab]
  );

  const handleViewDetails = useCallback((log) => {
    setSelectedLog(log);
    setDetailDialogOpen(true);
  }, []);

  return {
    loading,
    refreshing,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedLog,
    detailDialogOpen,
    setDetailDialogOpen,
    analytics,
    auditLogs,
    paymentLogs,
    enrollmentLogs,
    errorLogs,
    activityTrend,
    handleRefresh,
    handleSearch,
    handleExport,
    handleViewDetails,
  };
}

export function useAdminNotifications() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [statistics, setStatistics] = useState(null);
  const [history, setHistory] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    targetAudience: "all",
    scheduledFor: "",
  });

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, historyRes, scheduledRes] = await Promise.all([
        notificationsAPI
          .getStatistics()
          .catch((err) => ({ success: false, error: err.message })),
        notificationsAPI
          .getHistory({ limit: 50 })
          .catch((err) => ({ success: false, error: err.message })),
        notificationsAPI
          .getScheduled()
          .catch((err) => ({ success: false, error: err.message })),
      ]);

      if (statsRes?.success) setStatistics(statsRes.data);
      if (historyRes?.success) setHistory(historyRes.data?.notifications || []);
      if (scheduledRes?.success)
        setScheduled(scheduledRes.data?.notifications || []);

      if (!statsRes?.success && !historyRes?.success && !scheduledRes?.success) {
        toast.error("Failed to load notifications data");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    toast.success("Data refreshed");
  }, [fetchData]);

  const handleInputChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleGenerateAI = useCallback(async () => {
    if (!formData.targetAudience) {
      toast.error("Please select a target audience first");
      return;
    }
    setGeneratingAI(true);
    try {
      const suggestions = {
        all: {
          title: "🎉 Exciting Updates Coming Your Way!",
          message:
            "We've been working hard to bring you new features and improvements. Stay tuned for upcoming course releases, enhanced learning tools, and exclusive offers.",
        },
        students: {
          title: "📚 New Courses Just for You!",
          message:
            "We've curated a selection of new courses to help you keep leveling up. Explore our latest additions and continue your learning journey on Mentora!",
        },
        instructors: {
          title: "💡 Instructor Studio Tips & Updates",
          message:
            "Explore the new Instructor AI Copilot tools inside your course editor to draft quizzes, transcribe lessons, and polish your curriculum faster.",
        },
      };
      const suggestion = suggestions[formData.targetAudience] || suggestions.all;
      setFormData((prev) => ({
        ...prev,
        title: suggestion.title,
        message: suggestion.message,
      }));
      toast.success("Draft content generated");
    } finally {
      setGeneratingAI(false);
    }
  }, [formData.targetAudience]);

  const handleSendNotification = useCallback(async () => {
    if (!formData.title || !formData.message) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSending(true);
    try {
      const res = await notificationsAPI.broadcast({
        title: formData.title,
        message: formData.message,
        targetAudience: formData.targetAudience,
        ...(formData.scheduledFor && { scheduledFor: formData.scheduledFor }),
      });
      if (res?.success) {
        toast.success(
          formData.scheduledFor
            ? "Notification scheduled successfully"
            : "Notification sent successfully"
        );
        setCreateDialogOpen(false);
        setFormData({
          title: "",
          message: "",
          targetAudience: "all",
          scheduledFor: "",
        });
        fetchData();
      }
    } catch {
      toast.error("Failed to send notification");
    } finally {
      setSending(false);
    }
  }, [fetchData, formData]);

  const handleSendScheduled = useCallback(
    async (id) => {
      try {
        await notificationsAPI.sendScheduled(id);
        toast.success("Notification sent");
        fetchData();
      } catch {
        toast.error("Failed to send notification");
      }
    },
    [fetchData]
  );

  const handleCancelScheduled = useCallback(
    async (id) => {
      try {
        await notificationsAPI.cancelScheduled(id);
        toast.success("Notification cancelled");
        fetchData();
      } catch {
        toast.error("Failed to cancel notification");
      }
    },
    [fetchData]
  );

  const scheduledWithActions = useMemo(
    () =>
      scheduled.map((item) => ({
        ...item,
        onSend: handleSendScheduled,
        onCancel: handleCancelScheduled,
      })),
    [handleCancelScheduled, handleSendScheduled, scheduled]
  );

  return {
    loading,
    refreshing,
    createDialogOpen,
    setCreateDialogOpen,
    previewDialogOpen,
    setPreviewDialogOpen,
    sending,
    generatingAI,
    statistics,
    history,
    scheduledWithActions,
    formData,
    handleRefresh,
    handleInputChange,
    handleGenerateAI,
    handleSendNotification,
  };
}

export function useAdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [settings, setSettings] = useState({
    general: {
      siteName: "",
      siteDescription: "",
      contactEmail: "",
      contactPhone: "",
      maintenanceMode: false,
    },
    email: {
      smtpHost: "",
      smtpPort: "",
      smtpUser: "",
      smtpPassword: "",
      fromEmail: "",
      fromName: "",
    },
    payment: {
      currency: "USD",
      commissionRate: "20",
      payoutSchedule: "monthly",
      minimumPayout: "50",
      stripeEnabled: true,
      paypalEnabled: false,
    },
    course: {
      requireApproval: true,
      defaultPrice: "0",
      maxFileSize: "100",
      allowedFormats: "mp4,pdf,doc,docx",
      enableReviews: true,
      enableCertificates: true,
    },
  });

  const fetchSettings = useCallback(async () => {
    try {
      const res = await settingsAPI.getAll();
      if (res?.success && res.data?.settings) {
        const fetched = res.data.settings;
        setSettings((prev) => ({
          general: { ...prev.general, ...fetched.general },
          email: { ...prev.email, ...fetched.email },
          payment: { ...prev.payment, ...fetched.payment },
          course: { ...prev.course, ...fetched.course },
        }));
      }
    } catch {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleChange = useCallback((category, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [category]: { ...prev[category], [field]: value },
    }));
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const res = await settingsAPI.bulkUpdate(settings);
      if (res?.success) toast.success("Settings saved successfully");
    } catch (error) {
      toast.error(error?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }, [settings]);

  const handleReset = useCallback(() => {
    fetchSettings();
    toast.info("Settings reset to saved values");
  }, [fetchSettings]);

  return {
    loading,
    saving,
    activeTab,
    setActiveTab,
    settings,
    handleChange,
    handleSave,
    handleReset,
  };
}
