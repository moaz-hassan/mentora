"use client";

import Link from "next/link";
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Star,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
} from "lucide-react";
import { useFloatingAdvisor } from "@/hooks/ai/useFloatingAdvisor";

const STARTER_PROMPTS = [
  "Recommend a beginner web development course",
  "How do verified certificates work on Mentora?",
  "Show me free courses I can start today",
  "How do I become an instructor?",
];

function formatCoursePrice(course) {
  const base = Number(course.price) || 0;
  if (base <= 0) return "Free";
  if (course.have_discount && course.discount_value) {
    const disc =
      course.discount_type === "percentage"
        ? Math.max(0, base * (1 - Number(course.discount_value) / 100))
        : Math.max(0, base - Number(course.discount_value));
    return disc <= 0 ? "Free" : `$${disc.toFixed(2)}`;
  }
  return `$${base.toFixed(2)}`;
}

function renderInlineFormatted(text, onNavigate) {
  // Parse markdown links [Label](/path), **bold**, and bare internal paths like /help or /about
  const tokenRegex =
    /(\[[^\]]+\]\((?:\/[^\s)]+|https?:\/\/[^\s)]+)\)|\*\*[^*]+\*\*|`?\/(?:courses(?:\/[a-zA-Z0-9_-]+)?|help|about|become-instructor|enrollments|profile|chats|notifications|login|sign-up|dashboard\/(?:instructor|admin)(?:\/[a-zA-Z0-9_-]+)?)`?)/g;

  const parts = String(text || "").split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    // Markdown link: [Label](url)
    const mdLink = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (mdLink) {
      const [, label, href] = mdLink;
      if (href.startsWith("/")) {
        return (
          <Link
            key={idx}
            href={href}
            onClick={onNavigate}
            className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 transition-colors hover:text-brand-hover hover:decoration-brand"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:text-brand-hover"
        >
          {label}
        </a>
      );
    }

    // Bold text: **text**
    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldMatch) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {boldMatch[1]}
        </strong>
      );
    }

    // Bare internal route like /help or `/become-instructor`
    const routeMatch = part.match(/^`?(\/[a-zA-Z0-9/_-]+)`?$/);
    if (routeMatch) {
      const href = routeMatch[1];
      const friendlyLabels = {
        "/help": "Help Center & FAQ",
        "/about": "About Mentora",
        "/courses": "Course Catalog",
        "/become-instructor": "Become an Instructor",
        "/enrollments": "My Learning",
        "/profile": "Account Profile",
        "/chats": "Messages",
        "/notifications": "Notifications",
        "/login": "Sign In",
        "/sign-up": "Create Account",
        "/dashboard/instructor": "Instructor Studio",
        "/dashboard/admin": "Admin Console",
      };
      return (
        <Link
          key={idx}
          href={href}
          onClick={onNavigate}
          className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 transition-colors hover:text-brand-hover hover:decoration-brand"
        >
          {friendlyLabels[href] || href}
        </Link>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

function ChatCourseCard({ course, onNavigate }) {
  return (
    <Link
      href={`/courses/${course.id}`}
      onClick={onNavigate}
      className="group flex items-center gap-3 rounded-[14px] border border-border bg-surface p-2.5 transition-all hover:border-brand hover:shadow-sm"
    >
      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-[9px] bg-soft">
        {course.thumbnail_url ? (
          <img
            src={course.thumbnail_url}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-brand/60">
            <BookOpen className="size-5" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-brand truncate">
          {course.category || "Course"} · {course.level || "all levels"}
        </p>
        <p className="text-[13px] font-semibold text-ink line-clamp-1 group-hover:text-brand">
          {course.title}
        </p>
        <div className="mt-1 flex items-center justify-between text-[11.5px]">
          <span className="inline-flex items-center gap-1 text-ink-muted">
            <Star className="size-3 fill-amber-400 text-amber-400" />
            {Number(course.average_rating) > 0
              ? Number(course.average_rating).toFixed(1)
              : "New"}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-ink">
            {formatCoursePrice(course)}
            <ArrowRight className="size-3 text-brand transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function FloatingChatWidget() {
  const {
    user,
    isHidden,
    isOpen,
    setIsOpen,
    messages,
    input,
    setInput,
    loading,
    scrollRef,
    handleReset,
    handleFeedback,
    sendMessage,
    handleSubmit,
  } = useFloatingAdvisor();

  if (isHidden) return null;

  return (
    <>
      {/* Floating Mentora Teal Trigger Pill */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Mentora AI Advisor"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full bg-brand px-4 py-3 text-brand-foreground shadow-[0_12px_32px_rgba(8,127,121,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-hover cursor-pointer"
        >
          <Sparkles className="size-4.5 shrink-0" />
          <span className="text-[13.5px] font-semibold tracking-tight hidden sm:inline">
            Mentora AI
          </span>
        </button>
      )}

      {/* Advisor Chat Window */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[560px] max-h-[82vh] w-[calc(100vw-2.5rem)] max-w-[400px] flex-col overflow-hidden rounded-[22px] border border-border bg-surface text-ink shadow-[0_20px_60px_-12px_rgba(20,45,48,0.28)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.65)]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-[#074F4B] to-[#0B7991] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                <Sparkles className="size-4 text-[#84E8D5]" />
              </div>
              <div>
                <h3 className="text-[14.5px] font-semibold leading-tight">
                  Mentora AI Advisor
                </h3>
                <p className="text-[11px] text-white/80">
                  Course finder &amp; platform guide
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="New conversation"
                  aria-label="New conversation"
                  className="flex size-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Mentora AI Advisor"
                className="flex size-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto bg-canvas p-4"
          >
            {messages.length === 0 ? (
              <div className="space-y-4 pt-2">
                <div className="rounded-[16px] border border-border bg-surface p-4">
                  <p className="text-[14px] font-semibold text-ink">
                    Hi{user?.first_name ? `, ${user.first_name}` : ""}! How can I
                    help you learn today?
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                    Ask me to recommend Mentora courses by topic, level, or
                    budget — or ask anything about certificates, quizzes, and
                    teaching.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Try asking
                  </p>
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="block w-full rounded-[12px] border border-border bg-surface px-3.5 py-2.5 text-left text-[12.5px] font-medium text-ink transition-colors hover:border-brand hover:bg-brand-tint/40 hover:text-brand cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col gap-2 ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-[16px] px-3.5 py-2.5 text-[13.5px] leading-[1.55] whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "rounded-br-[4px] bg-brand text-brand-foreground"
                        : msg.isError
                          ? "rounded-bl-[4px] border border-brand-danger/40 bg-brand-danger/10 text-ink"
                          : "rounded-bl-[4px] border border-border bg-surface text-ink"
                    }`}
                  >
                    {msg.role === "assistant"
                      ? renderInlineFormatted(msg.content, () => setIsOpen(false))
                      : msg.content}
                  </div>

                  {/* Recommended Course Cards */}
                  {msg.role === "assistant" &&
                    Array.isArray(msg.courses) &&
                    msg.courses.length > 0 && (
                      <div className="w-full max-w-[94%] space-y-2 pt-0.5">
                        {msg.courses.map((course) => (
                          <ChatCourseCard
                            key={course.id}
                            course={course}
                            onNavigate={() => setIsOpen(false)}
                          />
                        ))}
                      </div>
                    )}

                  {/* Feedback & Grounding Row */}
                  {msg.role === "assistant" && !msg.isError && msg.logId && (
                    <div className="flex items-center gap-2 px-1 text-[11px] text-ink-muted">
                      <span>Was this helpful?</span>
                      <button
                        type="button"
                        onClick={() => handleFeedback(idx, msg.logId, "up")}
                        aria-label="Helpful"
                        className={`rounded-md p-1 transition-colors cursor-pointer ${
                          msg.feedback === "up"
                            ? "bg-brand-tint text-brand"
                            : "hover:bg-soft hover:text-ink"
                        }`}
                      >
                        <ThumbsUp className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeedback(idx, msg.logId, "down")}
                        aria-label="Not helpful"
                        className={`rounded-md p-1 transition-colors cursor-pointer ${
                          msg.feedback === "down"
                            ? "bg-brand-danger/15 text-brand-danger"
                            : "hover:bg-soft hover:text-ink"
                        }`}
                      >
                        <ThumbsDown className="size-3" />
                      </button>
                      {msg.feedback === "down" && (
                        <span className="text-[10.5px] text-brand-cyan">
                          Logged for our team to improve
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-2.5 rounded-[16px] rounded-bl-[4px] border border-border bg-surface px-4 py-3 text-[12.5px] text-ink-muted w-fit shadow-xs">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="size-1.5 rounded-full bg-brand animate-bounce [animation-delay:-0.24s]" />
                  <span className="size-1.5 rounded-full bg-brand animate-bounce [animation-delay:-0.12s]" />
                  <span className="size-1.5 rounded-full bg-brand animate-bounce" />
                </span>
                <span className="font-medium">Thinking...</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border bg-surface p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about courses, certificates, or topics..."
              disabled={loading}
              className="h-10 flex-1 rounded-full border border-border bg-canvas px-4 text-[13px] text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-40 cursor-pointer"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
