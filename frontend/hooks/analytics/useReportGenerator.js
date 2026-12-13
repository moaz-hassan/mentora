"use client";

import { useState, useEffect, useCallback } from "react";
import { generateReport } from "@/lib/apiCalls/analytics/generateReport.apiCall";
import { getAllInstructorCourses } from "@/lib/apiCalls/instructor/getAllInstructorCourses.apiCall";
import { generatePDF } from "@/lib/utils/pdfGenerator";
import { generateCSV } from "@/lib/utils/csvGenerator";

export function useReportGenerator() {
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [format, setFormat] = useState("pdf");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await getAllInstructorCourses();
        if (!cancelled) setAllCourses(response?.data || []);
      } catch {
        // Non-blocking
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCourseToggle = useCallback((courseId) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedCourses((prev) =>
      prev.length === allCourses.length ? [] : allCourses.map((c) => c.id)
    );
  }, [allCourses]);

  const handleGenerate = useCallback(async () => {
    try {
      setGenerating(true);
      setError(null);

      const response = await generateReport({
        startDate: dateRange.start || null,
        endDate: dateRange.end || null,
        courseIds: selectedCourses.length > 0 ? selectedCourses : null,
        anonymizeStudents: true,
      });
      const reportData = response.data;

      if (format === "pdf") {
        await generatePDF(reportData);
      } else {
        await generateCSV(reportData);
      }
      setShowModal(false);
    } catch {
      setError("Failed to generate report. Please try again.");
    } finally {
      setGenerating(false);
    }
  }, [dateRange.end, dateRange.start, format, selectedCourses]);

  return {
    dateRange,
    setDateRange,
    selectedCourses,
    allCourses,
    format,
    setFormat,
    generating,
    error,
    showModal,
    setShowModal,
    handleCourseToggle,
    handleSelectAll,
    handleGenerate,
  };
}
