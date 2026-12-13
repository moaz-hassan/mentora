"use client";

import { Sparkles, RefreshCw } from "lucide-react";
import { useAdminPlatformInsights } from "@/hooks/ai/useAiWidgets";

export default function AdminAIInsights({ platformData }) {
  const { insights, loading, fetchInsights } =
    useAdminPlatformInsights(platformData);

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
            <p className="text-xs text-ink-muted">On-demand operational analysis</p>
          </div>
        </div>
        <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand">
          On-Demand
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
          Click below to generate an AI analysis of current platform metrics.
        </p>
      )}

      <button
        type="button"
        onClick={fetchInsights}
        disabled={loading}
        className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand hover:underline disabled:opacity-50"
      >
        <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
        {insights ? "Refresh Insights" : "Generate Insights"}
      </button>
    </div>
  );
}
