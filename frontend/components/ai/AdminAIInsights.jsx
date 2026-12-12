"use client";

import { useState, useEffect } from "react";
import { Sparkles, RefreshCw } from "lucide-react";

export default function AdminAIInsights({ platformData }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

  useEffect(() => {
    if (platformData) {
      fetchInsights();
    }
  }, [platformData]);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/api/ai/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: JSON.stringify(platformData),
          analysisType: "insights",
        }),
      });

      const data = await response.json();
      if (data.success) {
        setInsights(data.analysis);
      }
    } catch (error) {
      console.error("Error fetching AI insights:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-[20px] border border-brand/35 bg-surface p-6 shadow-[0_4px_16px_rgba(20,45,48,0.04)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-[12px] bg-brand-tint text-brand">
            <Sparkles className="size-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">
              Gemini AI Platform Insights
            </h3>
            <p className="text-xs text-ink-muted">Live operational analysis</p>
          </div>
        </div>
        <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand">
          Live Analysis
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-ink-muted">Analyzing platform metrics...</p>
      ) : insights ? (
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
          {insights}
        </p>
      ) : (
        <p className="text-sm text-ink-muted">
          No insights available at this time.
        </p>
      )}

      <button
        type="button"
        onClick={fetchInsights}
        className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
      >
        <RefreshCw className="size-3.5" />
        Refresh Insights
      </button>
    </div>
  );
}
