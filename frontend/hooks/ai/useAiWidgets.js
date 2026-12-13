"use client";

import { useState, useEffect, useCallback } from "react";
import analyze from "@/lib/apiCalls/ai/analyze.apiCall";
import chat from "@/lib/apiCalls/ai/chat.apiCall";
import getSuggestions from "@/lib/apiCalls/ai/getSuggestions.apiCall";
import { hasAuthToken } from "@/lib/utils/authSession";

export function useAdminPlatformInsights(platformData) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchInsights = useCallback(async () => {
    if (!platformData || !hasAuthToken()) return;
    setLoading(true);
    try {
      const data = await analyze(JSON.stringify(platformData), "insights");
      if (data?.success) {
        setInsights(data.analysis || data.data?.analysis || null);
      }
    } catch {
      // Silently preserve existing state
    } finally {
      setLoading(false);
    }
  }, [platformData]);

  return { insights, loading, fetchInsights };
}

export function useContentModeration(content) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeContent = useCallback(async () => {
    setLoading(true);
    try {
      const data = await analyze(content, "moderation");
      if (data?.success) {
        setAnalysis(data.analysis || data.data?.analysis || null);
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, [content]);

  return { analysis, loading, analyzeContent };
}

export function useContentSuggestions(contentType = "course") {
  const [prompt, setPrompt] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [loading, setLoading] = useState(false);

  const generateSuggestions = useCallback(async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const data = await chat(
        `Generate ${contentType} content suggestions for: ${prompt}`,
        { page: "content-creation", data: { contentType } }
      );
      if (data?.success) {
        setSuggestions(data.response || data.data?.reply || "");
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, [contentType, prompt]);

  return { prompt, setPrompt, suggestions, loading, generateSuggestions };
}

export function useCourseAiInsights(courseId, courseData) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = useCallback(async () => {
    if (!courseData || !hasAuthToken()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getSuggestions({
        type: "course-insights",
        courseId,
        data: {
          courseTitle: courseData.title,
          enrollmentCount: courseData.enrollmentCount || 0,
          completionRate: courseData.completionRate || 0,
          averageRating: courseData.averageRating || 0,
          recentActivity: courseData.recentActivity || "No recent activity",
        },
      });
      if (data?.success) {
        setInsights(data.suggestions || data.data?.suggestions || null);
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, [courseData, courseId]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  return { insights, loading, fetchInsights };
}
