"use client";

import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import {
  copilotGenerateQuiz,
  copilotSummarizeLesson,
  copilotImproveCourse,
  transcribeLessonVideo,
} from "@/lib/apiCalls/ai/chat.apiCall";
import { createQuiz } from "@/lib/apiCalls/quizzes/createQuiz";
import { getAuthToken } from "@/lib/utils/authSession";

export function useInstructorCopilot({ courseId, courseData, onRefetch }) {
  const chapters = useMemo(
    () => courseData?.chapters || courseData?.Chapters || [],
    [courseData]
  );

  const allLessons = useMemo(() => {
    const list = [];
    for (const ch of chapters) {
      const chId = ch.id || ch._id;
      const lessons = ch.lessons || ch.Lessons || [];
      for (const l of lessons) {
        list.push({
          id: l.id || l._id,
          title: l.title,
          chapterId: chId,
          chapterTitle: ch.title,
          lessonType: l.lesson_type || "video",
          hasVideo: Boolean(l.video_url || l.video_public_id),
        });
      }
    }
    return list;
  }, [chapters]);

  const [toolTab, setToolTab] = useState("quiz");

  const [selectedChapterId, setSelectedChapterId] = useState(
    chapters[0]?.id || chapters[0]?._id || ""
  );
  const [questionCount, setQuestionCount] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [quizDraft, setQuizDraft] = useState(null);
  const [savingQuiz, setSavingQuiz] = useState(false);

  const [selectedLessonId, setSelectedLessonId] = useState(
    allLessons[0]?.id || ""
  );
  const [transcribing, setTranscribing] = useState(false);
  const [transcriptResult, setTranscriptResult] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  const [lessonSummary, setLessonSummary] = useState("");

  const [analyzingCourse, setAnalyzingCourse] = useState(false);
  const [courseAnalysis, setCourseAnalysis] = useState(null);

  const handleGenerateQuiz = useCallback(async () => {
    const chId = selectedChapterId || chapters[0]?.id || chapters[0]?._id;
    if (!chId) {
      toast.error("Please add and save at least one chapter first.");
      return;
    }
    setGeneratingQuiz(true);
    try {
      const res = await copilotGenerateQuiz({
        courseId,
        chapterId: chId,
        questionCount,
        difficulty,
      });
      if (res?.success) {
        setQuizDraft(res.data);
        toast.success(
          `Generated ${res.data?.questions?.length || 0} quiz questions!`
        );
      }
    } catch (err) {
      toast.error(err?.message || "Failed to generate quiz draft");
    } finally {
      setGeneratingQuiz(false);
    }
  }, [chapters, courseId, difficulty, questionCount, selectedChapterId]);

  const handleRemoveDraftQuestion = useCallback((idx) => {
    setQuizDraft((prev) =>
      prev
        ? { ...prev, questions: prev.questions.filter((_, i) => i !== idx) }
        : prev
    );
  }, []);

  const handleSaveDraftAsQuiz = useCallback(async () => {
    if (!quizDraft || !quizDraft.questions?.length) return;
    setSavingQuiz(true);
    try {
      const token = getAuthToken();
      await createQuiz(
        {
          chapter_id: quizDraft.chapterId,
          title: quizDraft.suggestedTitle || "Chapter Quiz",
          questions: quizDraft.questions.map((q) => ({
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
          })),
        },
        token
      );
      toast.success("Quiz saved to chapter successfully!");
      setQuizDraft(null);
      if (onRefetch) await onRefetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save quiz");
    } finally {
      setSavingQuiz(false);
    }
  }, [onRefetch, quizDraft]);

  const handleTranscribe = useCallback(async () => {
    const lId = selectedLessonId || allLessons[0]?.id;
    if (!lId) {
      toast.error("Please save at least one video lesson first.");
      return;
    }
    setTranscribing(true);
    setTranscriptResult(null);
    try {
      const res = await transcribeLessonVideo(lId);
      if (res?.success) {
        setTranscriptResult(res.data);
        toast.success("Video transcribed with Whisper & indexed into RAG!");
      }
    } catch (err) {
      toast.error(
        err?.message ||
          "Transcription failed (ensure the local Whisper Docker container is running)"
      );
    } finally {
      setTranscribing(false);
    }
  }, [allLessons, selectedLessonId]);

  const handleSummarizeLesson = useCallback(async () => {
    const lId = selectedLessonId || allLessons[0]?.id;
    if (!lId) {
      toast.error("Please save at least one lesson first.");
      return;
    }
    setSummarizing(true);
    try {
      const res = await copilotSummarizeLesson({ courseId, lessonId: lId });
      if (res?.success) {
        setLessonSummary(res.data?.summary || "");
        toast.success("Lesson summary generated!");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to generate lesson summary");
    } finally {
      setSummarizing(false);
    }
  }, [allLessons, courseId, selectedLessonId]);

  const handleImproveCourse = useCallback(async () => {
    setAnalyzingCourse(true);
    try {
      const res = await copilotImproveCourse({ courseId });
      if (res?.success) {
        setCourseAnalysis(res.data);
        toast.success("Course recommendations ready!");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to analyze course");
    } finally {
      setAnalyzingCourse(false);
    }
  }, [courseId]);

  const copyText = useCallback((text, label = "Copied to clipboard") => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success(label);
    }
  }, []);

  return {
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
  };
}
