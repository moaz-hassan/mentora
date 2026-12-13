"use client";

import {
  Sparkles,
  ListChecks,
  FileAudio,
  Wand2,
  Loader2,
  CheckCircle2,
  Copy,
  Trash2,
  Save,
  BookOpen,
} from "lucide-react";
import { useInstructorCopilot } from "@/hooks/instructor/useInstructorCopilot";

export default function InstructorAICopilot({ courseId, courseData, onRefetch }) {
  const {
    chapters,
    allLessons,
    toolTab,
    setToolTab,
    selectedChapterId,
    setSelectedChapterId,
    questionCount,
    setQuestionCount,
    difficulty,
    setDifficulty,
    generatingQuiz,
    quizDraft,
    savingQuiz,
    selectedLessonId,
    setSelectedLessonId,
    transcribing,
    transcriptResult,
    summarizing,
    lessonSummary,
    analyzingCourse,
    courseAnalysis,
    handleGenerateQuiz,
    handleRemoveDraftQuestion,
    handleSaveDraftAsQuiz,
    handleTranscribe,
    handleSummarizeLesson,
    handleImproveCourse,
    copyText,
  } = useInstructorCopilot({ courseId, courseData, onRefetch });

  return (
    <div className="space-y-6 rounded-[20px] border border-border bg-surface p-6">
      {/* Copilot Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-[11px] font-semibold text-brand mb-1.5">
            <Sparkles className="size-3.5" />
            INSTRUCTOR AI COPILOT
          </span>
          <h2 className="text-xl font-bold text-ink">
            Author Quizzes, Transcripts &amp; Curriculum Insights
          </h2>
          <p className="text-sm text-ink-muted">
            Powered by your course&apos;s own lessons, Whisper transcripts, and uploaded materials.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "quiz", label: "Quiz Builder AI", icon: ListChecks },
            { id: "lessons", label: "Transcripts & Summaries", icon: FileAudio },
            { id: "polish", label: "Course Polish", icon: Wand2 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setToolTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  toolTab === t.id
                    ? "bg-brand text-brand-foreground"
                    : "border border-border bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                <Icon className="size-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TOOL 1: AI Quiz Builder */}
      {toolTab === "quiz" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Select Chapter
              </label>
              <select
                value={selectedChapterId || chapters[0]?.id || chapters[0]?._id || ""}
                onChange={(e) => setSelectedChapterId(e.target.value)}
                className="h-10 w-full rounded-[10px] border border-border bg-canvas px-3 text-sm text-ink focus:border-brand focus:outline-none"
              >
                {chapters.length === 0 && (
                  <option value="">No saved chapters yet</option>
                )}
                {chapters.map((ch, idx) => (
                  <option key={ch.id || ch._id} value={ch.id || ch._id}>
                    Chapter {idx + 1}: {ch.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Questions
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="h-10 w-full rounded-[10px] border border-border bg-canvas px-3 text-sm text-ink"
              >
                <option value={3}>3 Questions</option>
                <option value={5}>5 Questions</option>
                <option value={8}>8 Questions</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="h-10 w-full rounded-[10px] border border-border bg-canvas px-3 text-sm text-ink"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateQuiz}
            disabled={generatingQuiz || chapters.length === 0}
            className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
          >
            {generatingQuiz ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            {generatingQuiz ? "Generating Quiz Draft..." : "Generate Chapter Quiz Draft"}
          </button>

          {quizDraft && (
            <div className="space-y-4 rounded-[16px] border border-border bg-canvas p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-3">
                <div>
                  <h3 className="text-base font-bold text-ink">
                    {quizDraft.suggestedTitle}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Review or remove questions below, then save directly to your chapter.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveDraftAsQuiz}
                  disabled={savingQuiz || !quizDraft.questions?.length}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
                >
                  {savingQuiz ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Save className="size-3.5" />
                  )}
                  Save as Chapter Quiz
                </button>
              </div>

              <div className="space-y-3">
                {quizDraft.questions.map((q, idx) => (
                  <div
                    key={idx}
                    className="rounded-[12px] border border-border bg-surface p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">
                        {idx + 1}. {q.question}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRemoveDraftQuestion(idx)}
                        aria-label="Remove question"
                        className="rounded-md p-1 text-ink-muted hover:bg-brand-danger/10 hover:text-brand-danger cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {q.options.map((opt, oi) => (
                        <div
                          key={oi}
                          className={`rounded-lg border px-3 py-1.5 text-xs ${
                            oi === q.correctAnswer
                              ? "border-brand bg-brand-tint/60 font-semibold text-brand"
                              : "border-border bg-canvas text-ink-muted"
                          }`}
                        >
                          {String.fromCharCode(65 + oi)}. {opt}
                        </div>
                      ))}
                    </div>
                    {q.explanation && (
                      <p className="text-xs text-ink-muted pt-1">
                        <span className="font-semibold text-ink">Explanation:</span>{" "}
                        {q.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOOL 2: Video Transcription (Free Whisper) & Lesson Summaries */}
      {toolTab === "lessons" && (
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Select Lesson
            </label>
            <select
              value={selectedLessonId || allLessons[0]?.id || ""}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              className="h-10 w-full max-w-xl rounded-[10px] border border-border bg-canvas px-3 text-sm text-ink focus:border-brand focus:outline-none"
            >
              {allLessons.length === 0 && (
                <option value="">No saved lessons yet</option>
              )}
              {allLessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.chapterTitle} → {l.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleTranscribe}
              disabled={transcribing || allLessons.length === 0}
              className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
            >
              {transcribing ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <FileAudio className="size-4" />
              )}
              {transcribing
                ? "Transcribing via Local Whisper..."
                : "Transcribe Video (Free Whisper)"}
            </button>

            <button
              type="button"
              onClick={handleSummarizeLesson}
              disabled={summarizing || allLessons.length === 0}
              className="inline-flex h-10 items-center gap-2 rounded-[12px] border border-border bg-canvas px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand disabled:opacity-50 cursor-pointer"
            >
              {summarizing ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <BookOpen className="size-4" />
              )}
              {summarizing ? "Summarizing..." : "Generate Lesson Summary"}
            </button>
          </div>

          {transcriptResult && (
            <div className="rounded-[14px] border border-brand/30 bg-brand-tint/40 p-4 text-sm text-ink space-y-1">
              <div className="flex items-center gap-2 font-semibold text-brand">
                <CheckCircle2 className="size-4" />
                Video Transcribed &amp; Indexed into Qdrant
              </div>
              <p className="text-xs text-ink-muted">
                Detected language: <b>{transcriptResult.language || "auto"}</b> ·
                Length: <b>{transcriptResult.transcriptLength?.toLocaleString()} chars</b> ·
                Duration: <b>{transcriptResult.duration}s</b>
              </p>
            </div>
          )}

          {lessonSummary && (
            <div className="rounded-[16px] border border-border bg-canvas p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-ink">
                  Generated Lesson Summary &amp; Takeaways
                </h4>
                <button
                  type="button"
                  onClick={() => copyText(lessonSummary, "Summary copied!")}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1 text-xs font-semibold text-ink hover:border-brand hover:text-brand cursor-pointer"
                >
                  <Copy className="size-3.5" />
                  Copy
                </button>
              </div>
              <p className="text-sm text-ink-muted whitespace-pre-wrap leading-relaxed">
                {lessonSummary}
              </p>
            </div>
          )}
        </div>
      )}

      {/* TOOL 3: Course Polish & Learning Objectives */}
      {toolTab === "polish" && (
        <div className="space-y-5">
          <button
            type="button"
            onClick={handleImproveCourse}
            disabled={analyzingCourse}
            className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
          >
            {analyzingCourse ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Wand2 className="size-4" />
            )}
            {analyzingCourse
              ? "Analyzing Course Syllabus..."
              : "Analyze Course & Suggest Improvements"}
          </button>

          {courseAnalysis && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-[16px] border border-border bg-canvas p-4 space-y-2 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-brand">
                    Suggested Subtitle
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(courseAnalysis.suggestedSubtitle, "Subtitle copied!")
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
                  >
                    <Copy className="size-3" />
                    Copy
                  </button>
                </div>
                <p className="text-sm font-medium text-ink">
                  {courseAnalysis.suggestedSubtitle}
                </p>
              </div>

              <div className="rounded-[16px] border border-border bg-canvas p-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-brand">
                  Suggested Learning Objectives
                </h4>
                <ul className="space-y-1.5 text-sm text-ink-muted list-disc pl-4">
                  {courseAnalysis.learningObjectives?.map((obj, i) => (
                    <li key={i}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[16px] border border-border bg-canvas p-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-cyan">
                  Curriculum Gap &amp; Quality Suggestions
                </h4>
                <ul className="space-y-1.5 text-sm text-ink-muted list-disc pl-4">
                  {courseAnalysis.curriculumSuggestions?.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
