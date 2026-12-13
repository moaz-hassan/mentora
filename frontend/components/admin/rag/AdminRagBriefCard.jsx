"use client";

import { Sparkles, CheckCircle2, XCircle, AlertTriangle, X } from "lucide-react";

const DECISION_STYLES = {
  approve: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  strong_approve: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  needs_changes: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  review_carefully: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  reject: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300",
};

/**
 * Displays an on-demand AI Review Brief for a pending course or chapter.
 */
export function AdminRagReviewBriefCard({ brief, onClose }) {
  if (!brief) return null;

  const badgeCls =
    DECISION_STYLES[brief.suggestedDecision] ||
    "bg-soft text-ink-muted";

  return (
    <div className="mt-4 rounded-[14px] border border-brand/25 bg-brand-tint/20 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-brand" />
          <span className="text-sm font-semibold text-ink">AI Review Brief (RAG)</span>
          <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-bold text-brand border border-brand/20">
            Quality: {brief.qualityScore}/100
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeCls}`}>
            Suggested: {String(brief.suggestedDecision || "").replace("_", " ")}
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-ink-muted hover:bg-surface hover:text-ink cursor-pointer"
              aria-label="Close AI brief"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-ink">{brief.summary}</p>

      {brief.completenessChecklist?.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {brief.completenessChecklist.map((c, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 rounded-lg border border-border bg-surface p-2.5 text-xs"
            >
              {c.passed ? (
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 size-3.5 shrink-0 text-red-500" />
              )}
              <div>
                <p className="font-semibold text-ink">{c.item}</p>
                {c.note && <p className="text-ink-muted">{c.note}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {brief.policyFlags?.length > 0 && (
        <div className="rounded-lg border border-amber-300/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="size-3.5" />
            Policy &amp; Quality Flags
          </p>
          <ul className="list-disc pl-5 text-xs text-amber-900 dark:text-amber-200 space-y-0.5">
            {brief.policyFlags.map((flag, i) => (
              <li key={i}>{flag}</li>
            ))}
          </ul>
        </div>
      )}

      {brief.reasoning && (
        <p className="text-xs text-ink-muted border-t border-border pt-2">
          <span className="font-semibold text-ink">Recommendation:</span> {brief.reasoning}
        </p>
      )}
    </div>
  );
}
