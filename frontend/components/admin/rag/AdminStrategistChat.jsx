"use client";

import Link from "next/link";
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  FileWarning,
  HelpCircle,
} from "lucide-react";
import { useAdminStrategistChat } from "@/hooks/admin/useAdminRag";

const STRATEGY_PROMPTS = [
  {
    label: "Platform Health & Priorities",
    prompt: "Give me an executive briefing of Mentora's current health and the top 3 priorities I should act on today.",
  },
  {
    label: "Grow Enrollments & Revenue",
    prompt: "Based on our current courses and metrics, let's negotiate a practical plan to grow student enrollments and revenue.",
  },
  {
    label: "Audit Reports & Risks",
    prompt: "Review our open reports and recent system errors — what risks need immediate admin attention?",
  },
  {
    label: "Catalog & Category Gaps",
    prompt: "Which course categories are underserved right now, and what kind of instructors should we recruit?",
  },
  {
    label: "Unanswered User Questions",
    prompt: "What are users asking our AI that we couldn't answer, and what platform improvements do those gaps reveal?",
  },
];

/**
 * Renders inline Markdown (**bold**, `code`, and clickable [Label](/path) links).
 */
function renderInline(text) {
  const regex = /(\[([^\]]+)\]\((\/[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`)/g;
  const parts = [];
  let lastIdx = 0;
  let match;
  let k = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    if (match[2] && match[3]) {
      parts.push(
        <Link
          key={`lnk-${k++}`}
          href={match[3]}
          className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:text-brand-hover"
        >
          {match[2]}
        </Link>
      );
    } else if (match[4]) {
      parts.push(
        <strong key={`b-${k++}`} className="font-semibold text-ink">
          {match[4]}
        </strong>
      );
    } else if (match[5]) {
      parts.push(
        <code
          key={`c-${k++}`}
          className="rounded bg-soft px-1.5 py-0.5 font-mono text-[11.5px] text-ink"
        >
          {match[5]}
        </code>
      );
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts;
}

function FormattedMessage({ content }) {
  const lines = String(content || "").split("\n");
  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed text-ink">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;

        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={i} className="pt-1 text-xs font-bold uppercase tracking-wider text-brand">
              {renderInline(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={i} className="pt-1 text-sm font-bold text-ink">
              {renderInline(trimmed.slice(3))}
            </h3>
          );
        }
        if (/^[-*•]\s+/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
              <span className="flex-1">{renderInline(trimmed.replace(/^[-*•]\s+/, ""))}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="font-semibold text-brand shrink-0">{numMatch[1]}</span>
              <span className="flex-1">{renderInline(numMatch[2])}</span>
            </div>
          );
        }

        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

/**
 * Executive Admin AI Strategist & Operations Chatbot Drawer.
 * Mounted in AdminLayout — strictly on-demand (0 API calls until admin sends a message).
 */
export function AdminStrategistChat({ user }) {
  const {
    isOpen,
    setIsOpen,
    expanded,
    setExpanded,
    messages,
    input,
    setInput,
    loading,
    snapshot,
    copiedId,
    scrollRef,
    sendMessage,
    handleReset,
    handleCopy,
  } = useAdminStrategistChat();

  const firstName = user?.first_name || "Admin";

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-brand px-4 py-3 text-sm font-semibold text-brand-foreground shadow-xl shadow-brand/25 transition-all hover:scale-[1.02] hover:bg-brand-hover cursor-pointer"
          aria-label="Open Mentora Admin Strategist"
        >
          <span className="flex size-6 items-center justify-center rounded-full bg-white/20">
            <Sparkles className="size-3.5" />
          </span>
          <span>Admin Strategist</span>
        </button>
      )}

      {/* Slide-Over Drawer */}
      {isOpen && (
        <div
          className={`fixed bottom-4 right-4 z-50 flex flex-col overflow-hidden rounded-[22px] border border-border bg-surface shadow-2xl transition-all duration-200 ${
            expanded
              ? "h-[86vh] w-[min(94vw,720px)]"
              : "h-[min(82vh,680px)] w-[min(94vw,440px)]"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-brand/10 via-surface to-surface px-4 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-sm">
                <ShieldCheck className="size-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="truncate text-sm font-bold text-ink">
                    Mentora Admin Strategist
                  </h2>
                  <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                    Live RAG
                  </span>
                </div>
                <p className="truncate text-[11px] text-ink-muted">
                  Platform Strategy · Reports · Growth · Ops
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="New strategy session"
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-soft hover:text-ink cursor-pointer"
                >
                  <RotateCcw className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                title={expanded ? "Compact width" : "Expand width"}
                className="hidden sm:inline-flex rounded-lg p-1.5 text-ink-muted hover:bg-soft hover:text-ink cursor-pointer"
              >
                {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-soft hover:text-ink cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Live Telemetry Pill Strip (appears once synced) */}
          {snapshot && (
            <div className="flex flex-wrap items-center gap-2 border-b border-border bg-canvas/60 px-4 py-2 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 border border-border">
                <TrendingUp className="size-3 text-brand" />
                Pending courses: <strong className="text-ink">{snapshot.pendingCourses}</strong>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 border border-border">
                <FileWarning className="size-3 text-amber-500" />
                Open reports: <strong className="text-ink">{snapshot.openReports}</strong>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 border border-border">
                <AlertTriangle className="size-3 text-red-500" />
                24h errors: <strong className="text-ink">{snapshot.errors24h}</strong>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 border border-border">
                <HelpCircle className="size-3 text-brand" />
                AI gaps: <strong className="text-ink">{snapshot.unansweredGaps}</strong>
              </span>
            </div>
          )}

          {/* Messages Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="space-y-4 py-2">
                <div className="rounded-2xl border border-border bg-canvas/60 p-4 space-y-1.5">
                  <p className="text-sm font-semibold text-ink">
                    Welcome, {firstName}.
                  </p>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    I have live visibility into Mentora&apos;s users, courses, revenue, open reports, error logs, and unanswered AI questions. Ask me anything to brainstorm improvements, audit risks, or build an action plan.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted px-1">
                    Quick Strategy Topics
                  </p>
                  <div className="flex flex-col gap-2">
                    {STRATEGY_PROMPTS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => sendMessage(item.prompt)}
                        className="group flex items-center justify-between rounded-xl border border-border bg-canvas/40 px-3.5 py-2.5 text-left text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-brand-tint/30 cursor-pointer"
                      >
                        <span>{item.label}</span>
                        <Sparkles className="size-3.5 shrink-0 text-ink-muted group-hover:text-brand" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 ${
                      msg.role === "user"
                        ? "bg-brand text-brand-foreground text-[13.5px] leading-relaxed"
                        : "border border-border bg-canvas/60"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <FormattedMessage content={msg.content} />
                    )}
                  </div>

                  {msg.role === "assistant" && (
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="mt-1 ml-1 inline-flex items-center gap-1 text-[11px] text-ink-muted hover:text-brand cursor-pointer"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="size-3 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" /> Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-canvas/60 px-3.5 py-2.5 text-xs text-ink-muted">
                  <span className="flex gap-1">
                    <span className="size-1.5 rounded-full bg-brand animate-bounce [animation-delay:-0.3s]" />
                    <span className="size-1.5 rounded-full bg-brand animate-bounce [animation-delay:-0.15s]" />
                    <span className="size-1.5 rounded-full bg-brand animate-bounce" />
                  </span>
                  <span>Analyzing platform telemetry...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-border bg-surface p-3"
          >
            <div className="flex items-end gap-2">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Discuss platform strategy, reports, growth, or improvements..."
                className="max-h-28 min-h-[40px] flex-1 resize-none rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="size-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
