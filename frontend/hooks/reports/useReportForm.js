"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import { createReport } from "@/lib/apiCalls/reports/createReport.apiCall";
import { hasAuthToken } from "@/lib/utils/authSession";

export function useReportForm({ contentId, contentType, onSuccess }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    contentReference: contentId || null,
    contentType: contentType || "general",
  });
  const [loading, setLoading] = useState(false);

  const updateField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      if (!formData.title.trim() || !formData.description.trim()) {
        toast.error("Title and description are required");
        return;
      }

      if (!hasAuthToken()) {
        toast.error("Please login to submit a report");
        return;
      }

      setLoading(true);
      try {
        const data = await createReport(formData);
        if (data?.success) {
          const ref = data.referenceNumber || data.data?.referenceNumber || "";
          toast.success(
            ref
              ? `Report submitted successfully! Reference #${ref}`
              : "Report submitted successfully!"
          );
          if (onSuccess) onSuccess(data.report || data.data);
        } else {
          toast.error(data?.error || data?.message || "Failed to submit report");
        }
      } catch (error) {
        toast.error(error?.message || "Failed to submit report. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [formData, onSuccess]
  );

  return { formData, loading, updateField, handleSubmit };
}
