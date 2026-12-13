"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  getReports,
  getReportsStats,
  getReportById,
  getReportAISummary,
  updateReportStatus,
  addReportNotes,
  resolveReport,
} from "@/lib/apiCalls/admin/reports.apiCall";
import { copilotInvestigateReport } from "@/lib/apiCalls/admin/rag.apiCall";

export function useAdminReports() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    reporterType: "all",
    status: "all",
    priority: "all",
  });
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [internalNote, setInternalNote] = useState("");
  const [resolutionDetails, setResolutionDetails] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const filterParams = {};
      if (filters.reporterType !== "all") filterParams.type = filters.reporterType;
      if (filters.status !== "all") filterParams.status = filters.status;
      if (filters.priority !== "all") filterParams.priority = filters.priority;

      const [reportsResult, statsResult] = await Promise.all([
        getReports(filterParams),
        getReportsStats(),
      ]);

      if (reportsResult?.success) {
        setReports(reportsResult.reports || reportsResult.data?.reports || []);
      } else {
        toast.error(reportsResult?.error || "Failed to load reports");
        setReports([]);
      }

      if (statsResult?.success) {
        setStats(statsResult.stats || statsResult.data?.stats || null);
      } else {
        setStats(null);
      }
    } catch {
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    toast.success("Reports refreshed");
  }, [fetchData]);

  const handleViewDetails = useCallback((report) => {
    setSelectedReport(report);
    setInternalNote("");
    setResolutionDetails("");
    setDetailDialogOpen(true);
  }, []);

  const handleUpdateStatus = useCallback(
    async (newStatus) => {
      if (!selectedReport) return;
      setUpdating(true);
      try {
        const result = await updateReportStatus(selectedReport.id, newStatus);
        if (result?.success) {
          toast.success(result.message || "Status updated");
          fetchData();
          setSelectedReport({ ...selectedReport, status: newStatus });
        } else {
          toast.error(result?.error || "Failed to update status");
        }
      } catch {
        toast.error("Failed to update status");
      } finally {
        setUpdating(false);
      }
    },
    [fetchData, selectedReport]
  );

  const handleAddNote = useCallback(async () => {
    if (!selectedReport || !internalNote.trim()) return;
    setUpdating(true);
    try {
      const result = await addReportNotes(selectedReport.id, internalNote);
      if (result?.success) {
        toast.success(result.message || "Note added");
        setInternalNote("");
        fetchData();
      } else {
        toast.error(result?.error || "Failed to add note");
      }
    } catch {
      toast.error("Failed to add note");
    } finally {
      setUpdating(false);
    }
  }, [fetchData, internalNote, selectedReport]);

  const handleResolve = useCallback(async () => {
    if (!selectedReport || !resolutionDetails.trim()) {
      toast.error("Please provide resolution details");
      return;
    }
    setUpdating(true);
    try {
      const result = await resolveReport(selectedReport.id, resolutionDetails);
      if (result?.success) {
        toast.success(result.message || "Report resolved");
        setDetailDialogOpen(false);
        fetchData();
      } else {
        toast.error(result?.error || "Failed to resolve report");
      }
    } catch {
      toast.error("Failed to resolve report");
    } finally {
      setUpdating(false);
    }
  }, [fetchData, resolutionDetails, selectedReport]);

  return {
    loading,
    refreshing,
    reports,
    stats,
    filters,
    setFilters,
    detailDialogOpen,
    setDetailDialogOpen,
    selectedReport,
    internalNote,
    setInternalNote,
    resolutionDetails,
    setResolutionDetails,
    updating,
    handleRefresh,
    handleViewDetails,
    handleUpdateStatus,
    handleAddNote,
    handleResolve,
  };
}

export function useAdminReportDetail(reportId) {
  const [report, setReport] = useState(null);
  const [aiSummary, setAiSummary] = useState(null);
  const [ragInvestigation, setRagInvestigation] = useState(null);
  const [loadingInvestigation, setLoadingInvestigation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!reportId) return;
    let cancelled = false;
    (async () => {
      try {
        const result = await getReportById(reportId);
        if (cancelled) return;
        if (result?.success) {
          setReport(result.report || result.data?.report || result.data);
        } else {
          toast.error(result?.error || "Failed to load report");
        }
      } catch {
        if (!cancelled) toast.error("Failed to load report");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reportId]);

  const fetchAISummary = useCallback(async () => {
    try {
      const result = await getReportAISummary(reportId);
      if (result?.success) {
        setAiSummary({
          summary: result.summary || result.data?.summary,
          recommendations:
            result.recommendations || result.data?.recommendations,
        });
        toast.success("AI insights generated");
      } else {
        toast.error(result?.error || "Failed to generate AI insights");
      }
    } catch {
      toast.error("Failed to generate AI insights");
    }
  }, [reportId]);

  const handleRagInvestigate = useCallback(async () => {
    if (!reportId || loadingInvestigation) return;
    setLoadingInvestigation(true);
    try {
      const res = await copilotInvestigateReport(reportId);
      if (res?.success) {
        setRagInvestigation(res.data);
        toast.success("AI Investigation Brief generated");
      } else {
        toast.error(res?.message || "Failed to generate investigation brief");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to generate investigation brief");
    } finally {
      setLoadingInvestigation(false);
    }
  }, [loadingInvestigation, reportId]);

  const updateStatus = useCallback(
    async (newStatus) => {
      setUpdating(true);
      try {
        const result = await updateReportStatus(reportId, newStatus);
        if (result?.success) {
          setReport(
            result.report ||
              result.data?.report ||
              ((prev) => ({ ...prev, status: newStatus }))
          );
          toast.success(result.message || "Status updated successfully");
        } else {
          toast.error(result?.error || "Failed to update status");
        }
      } catch {
        toast.error("Failed to update status");
      } finally {
        setUpdating(false);
      }
    },
    [reportId]
  );

  return {
    report,
    aiSummary,
    ragInvestigation,
    loadingInvestigation,
    loading,
    updating,
    fetchAISummary,
    handleRagInvestigate,
    updateStatus,
  };
}
