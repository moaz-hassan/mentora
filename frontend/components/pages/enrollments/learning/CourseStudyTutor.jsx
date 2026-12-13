"use client";

import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  BookOpen,
  FileText,
  GraduationCap,
  Lightbulb,
} from "lucide-react";
import { useCourseStudyTutor } from "@/hooks/ai/useCourseStudyTutor";
import { parseInlineMarkdown } from "@/lib/utils/markdown";

function renderFormattedText(text = "") {
  return parseInlineMarkdown(text).map((tok, i) =>
    tok.type === "bold" ? (
      <strong key={i} className="font-semibold text-ink">
        {tok.value}
      </strong>
    ) : (
      <span key={i}>{tok.value}</span>
    )
  );
}

export default function CourseStudyTutor({
  courseId,
  courseTitle,
  currentLesson,
  onSelectLesson,
}) {
  const {
    isOpen,
    setIsOpen,
    messages,
    input,
    setInput,
    loading,
    scrollRef,
    sendStudyPrompt,
    handleSubmit,
    handleReset,
  } = useCourseStudyTutor({ courseId, currentLesson });

  if (!courseId) return null;

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Course AI Study Tutor"
          className="fixed bottom-5 left-5 lg:left-auto lg:right-6 z-50 flex items-center gap-2 rounded-full bg-brand px-4 py-3 text-brand-foreground shadow-[0_12px_32px_rgba(8,127,121,0.38)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-hover cursor-pointer"
        >
          <GraduationCap className="size-4.5 shrink-0" />
          <span className="text-[13.5px] font-semibold">AI Study Tutor</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-5 left-5 lg:left-auto lg:right-6 z-50 flex h-[560px] max-h-[82vh] w-[calc(100vw-2.5rem)] max-w-[420px] flex-col overflow-hidden rounded-[22px] border border-border bg-surface text-ink shadow-[0_20px_60px_-12px_rgba(20,45,48,0.3)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.68)]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-[#074F4B] to-[#0B7991] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15">
                <GraduationCap className="size-4 text-[#84E8D5]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold leading-tight truncate">
                  AI Study Tutor
                </h3>
                <p className="text-[11px] text-white/80 truncate">
                  {currentLesson?.title || courseTitle || "Course Assistant"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="New study session"
                  aria-label="New study session"
                  className="flex size-8 items-center justify-center rounded-full text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Study Tutor"
                className="flex size-8 items-center justify-center rounded-full text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto bg-canvas p-4"
          >
            {messages.length === 0 ? (
              <div className="space-y-4 pt-1">
                <div className="rounded-[16px] border border-border bg-surface p-4">
                  <p className="text-[13.5px] font-semibold text-ink">
                    Stuck on a concept in this course?
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                    I answer strictly from{" "}
                    <span className="font-medium text-ink">{courseTitle}</span>
                    &apos;s lessons, video transcripts, and uploaded study materials.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Quick study actions
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      sendStudyPrompt("Summarize this lesson's key takeaways.", "summarize")
                    }
                    className="flex w-full items-center gap-2.5 rounded-[12px] border border-border bg-surface px-3.5 py-2.5 text-left text-[12.5px] font-medium text-ink transition-colors hover:border-brand hover:bg-brand-tint/40 hover:text-brand cursor-pointer"
                  >
                    <Sparkles className="size-4 text-brand shrink-0" />
                    <span>Summarize this lesson</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      sendStudyPrompt("Explain the main concepts covered in this lesson simply.", "qa")
                    }
                    className="flex w-full items-center gap-2.5 rounded-[12px] border border-border bg-surface px-3.5 py-2.5 text-left text-[12.5px] font-medium text-ink transition-colors hover:border-brand hover:bg-brand-tint/40 hover:text-brand cursor-pointer"
                  >
                    <Lightbulb className="size-4 text-amber-500 shrink-0" />
                    <span>Explain key concepts simply</span>
                  </button>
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
                    className={`max-w-[90%] rounded-[16px] px-3.5 py-2.5 text-[13.5px] leading-[1.55] whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "rounded-br-[4px] bg-brand text-brand-foreground"
                        : msg.isError
                          ? "rounded-bl-[4px] border border-brand-danger/40 bg-brand-danger/10 text-ink"
                          : "rounded-bl-[4px] border border-border bg-surface text-ink"
                    }`}
                  >
                    {msg.role === "assistant"
                      ? renderFormattedText(msg.content)
                      : msg.content}
                  </div>

                  {/* Clickable Course Citations */}
                  {msg.role === "assistant" &&
                    Array.isArray(msg.citations) &&
                    msg.citations.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                        {msg.citations.map((cit, ci) => (
                          <button
                            key={ci}
                            type="button"
                            onClick={() => {
                              if (cit.lessonId && onSelectLesson) {
                                onSelectLesson(cit.lessonId);
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted transition-colors hover:border-brand hover:text-brand cursor-pointer"
                          >
                            {cit.materialName ? (
                              <FileText className="size-3 text-brand-cyan shrink-0" />
                            ) : (
                              <BookOpen className="size-3 text-brand shrink-0" />
                            )}
                            <span className="max-w-[180px] truncate">
                              {cit.materialName || cit.lessonTitle}
                            </span>
                          </button>
                        ))}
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

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border bg-surface p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about this lesson..."
              disabled={loading}
              className="h-10 flex-1 rounded-full border border-border bg-canvas px-4 text-[13px] text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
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
