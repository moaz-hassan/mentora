"use client";

import { Sparkles, Send, Loader2, ChevronDown, ChevronUp, CheckCircle2, Lightbulb } from "lucide-react";
import { useAdminOpsExplorer } from "@/hooks/admin/useAdminRag";

const PRESET_QUESTIONS = {
  analytics: [
    "Summarize platform growth, enrollments, and top risks right now",
    "Which courses are performing best and what needs attention?",
    "Give me a quick executive briefing on pending approvals and reports",
  ],
  logs: [
    "Summarize recent system errors and highlight any urgent patterns",
    "Are there any failed payment trends or anomalies in the recent logs?",
    "Give me a security & audit activity briefing from recent admin actions",
  ],
};

/**
 * 100% On-Demand Admin Natural-Language Analytics & Log Explorer.
 * Starts collapsed/idle and NEVER makes an AI API call until the admin clicks a button.
 */
export function AdminRagOpsExplorer({ scope = "analytics" }) {
  const { open, setOpen, question, setQuestion, loading, result, runQuery } =
    useAdminOpsExplorer(scope);

  const presets = PRESET_QUESTIONS[scope] || PRESET_QUESTIONS.analytics;

  return (
    <div className="rounded-[16px] border border-border bg-surface shadow-xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-brand-tint text-brand">
            <Sparkles className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">
              AI {scope === "logs" ? "Log & Incident" : "Analytics"} Explorer (On-Demand)
            </h3>
            <p className="text-xs text-ink-muted">
              Ask natural-language questions grounded in live MongoDB {scope} — runs only when you click Ask.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-brand/30 bg-brand-tint/60 px-3.5 text-xs font-semibold text-brand transition-colors hover:bg-brand hover:text-brand-foreground cursor-pointer"
        >
          <Sparkles className="size-3.5" />
          {open ? "Hide AI Explorer" : "Ask AI Briefing"}
          {open ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-canvas/40 px-5 py-4 space-y-4">
          {/* Quick-ask buttons */}
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={loading}
                onClick={() => runQuery(preset)}
                className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-brand hover:text-brand disabled:opacity-50 cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Custom question input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runQuery();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                scope === "logs"
                  ? "e.g., Why did errors spike in the last 24 hours?"
                  : "e.g., Summarize enrollment & revenue performance this week..."
              }
              className="h-10 flex-1 rounded-[10px] border border-border bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              {loading ? "Analyzing..." : "Ask AI"}
            </button>
          </form>

          {/* On-demand response */}
          {result && (
            <div className="rounded-[12px] border border-brand/20 bg-surface p-4 space-y-3">
              <p className="text-sm leading-relaxed text-ink whitespace-pre-wrap">
                {result.answer}
              </p>

              {result.highlights?.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-border">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Key Highlights
                  </p>
                  <ul className="space-y-1">
                    {result.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-ink">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.suggestedActions?.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-border">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Suggested Next Actions
                  </p>
                  <ul className="space-y-1">
                    {result.suggestedActions.map((a, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-ink">
                        <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
