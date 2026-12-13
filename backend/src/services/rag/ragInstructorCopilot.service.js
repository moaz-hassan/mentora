import { GoogleGenAI } from "@google/genai";
import ragRepository from "../../repositories/rag/rag.repository.js";
import aiSecurity from "../ai/aiSecurity.service.js";
import { stripHTML } from "../../utils/sanitize.util.js";

const GEN_MODEL = process.env.RAG_GENERATION_MODEL || "gemini-2.5-flash";

function parseJsonFromGemini(raw = "") {
  const cleaned = String(raw || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error("AI returned an unexpected format. Please try again.");
  }
}

class RagInstructorCopilotService {
  constructor() {
    try {
      this.ai = new GoogleGenAI({});
    } catch {
      this.ai = null;
    }
  }

  async assertInstructorOwnership(user, courseId) {
    const course = await ragRepository.findCourseBasicById(courseId);
    if (!course) {
      const err = new Error("Course not found.");
      err.statusCode = 404;
      throw err;
    }

    const userId = user?.id || user?._id;
    const isAdmin = user?.role === "admin";
    const isOwner = String(course.instructor_id) === String(userId);

    if (!isAdmin && !isOwner) {
      const err = new Error("You can only use AI Copilot on your own courses.");
      err.statusCode = 403;
      throw err;
    }

    return course;
  }

  /**
   * Generate structured MCQ quiz questions for a chapter based strictly on its
   * lesson notes, video transcripts, and extracted PDF/DOCX materials.
   */
  async generateChapterQuiz({ user, courseId, chapterId, questionCount = 5, difficulty = "medium" }) {
    if (!this.ai || !process.env.GEMINI_API_KEY) {
      throw new Error("AI service is not configured. Please check GEMINI_API_KEY.");
    }

    const course = await this.assertInstructorOwnership(user, courseId);
    const bundle = await ragRepository.findCoursePrivateContent(courseId);
    const chapter = bundle?.chapters?.find((c) => String(c._id) === String(chapterId));

    if (!chapter) {
      const err = new Error("Chapter not found in this course.");
      err.statusCode = 404;
      throw err;
    }

    const chapterLessons = (bundle.lessons || []).filter(
      (l) => String(l.chapter_id) === String(chapterId)
    );

    const contentParts = [];
    for (const l of chapterLessons) {
      const notes = stripHTML(l.content || "");
      const matText = (l.materials || [])
        .map((m) => (m.plain_text ? `[Material: ${m.filename}]\n${m.plain_text.slice(0, 2000)}` : ""))
        .filter(Boolean)
        .join("\n\n");

      const section = [
        `Lesson: ${l.title}`,
        notes ? `Notes: ${notes.slice(0, 2500)}` : "",
        l.transcript ? `Video Transcript: ${l.transcript.slice(0, 3500)}` : "",
        matText,
      ]
        .filter(Boolean)
        .join("\n");

      if (section) contentParts.push(section);
    }

    const sourceMaterial =
      contentParts.join("\n\n---\n\n").slice(0, 14000) ||
      `Course: ${course.title}\nChapter: ${chapter.title}\nDescription: ${chapter.description || ""}`;

    const count = Math.min(10, Math.max(2, Number(questionCount) || 5));

    const prompt = `You are an expert instructional designer for Mentora LMS.
Generate exactly ${count} ${difficulty}-difficulty multiple-choice quiz questions for the chapter "${chapter.title}" in the course "${course.title}".

GROUNDING RULE:
Base every question strictly on the chapter content below. Each question must have exactly 4 distinct options and 1 clearly correct answer. Match the language of the chapter content (English or Arabic).

CHAPTER CONTENT:
${sourceMaterial}

Return ONLY valid JSON matching this exact schema (no markdown fences, no commentary):
{
  "suggestedTitle": "Chapter Quiz Title",
  "questions": [
    {
      "question": "Clear question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Brief 1-sentence explanation of why this answer is correct."
    }
  ]
}`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });

    const parsed = parseJsonFromGemini(res?.text || "");
    const questions = Array.isArray(parsed?.questions) ? parsed.questions : [];

    return {
      chapterId,
      chapterTitle: chapter.title,
      suggestedTitle: parsed?.suggestedTitle || `${chapter.title} — Quiz`,
      questions: questions.map((q) => ({
        question: aiSecurity.sanitizeOutput(String(q.question || "")),
        options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : [],
        correctAnswer: Number.isInteger(q.correctAnswer) ? q.correctAnswer : 0,
        explanation: aiSecurity.sanitizeOutput(String(q.explanation || "")),
      })),
    };
  }

  /**
   * Generate a crisp learner-facing summary & key takeaways for a lesson.
   */
  async summarizeLesson({ user, courseId, lessonId }) {
    if (!this.ai || !process.env.GEMINI_API_KEY) {
      throw new Error("AI service is not configured. Please check GEMINI_API_KEY.");
    }

    await this.assertInstructorOwnership(user, courseId);
    const info = await ragRepository.findLessonWithCourseById(lessonId);
    if (!info || !info.lesson || String(info.course?._id) !== String(courseId)) {
      const err = new Error("Lesson not found in this course.");
      err.statusCode = 404;
      throw err;
    }

    const l = info.lesson;
    const notes = stripHTML(l.content || "");
    const sourceText = [
      `Lesson Title: ${l.title}`,
      notes ? `Lesson Notes:\n${notes.slice(0, 4000)}` : "",
      l.transcript ? `Video Transcript:\n${l.transcript.slice(0, 6000)}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const prompt = `You are an instructional designer helping an instructor write clear lesson notes for Mentora LMS.
Based on the lesson content below, generate:
1. A concise 2-3 sentence overview paragraph.
2. 4-5 crisp bullet-point Key Takeaways for students.

Match the language of the lesson (English or Arabic).

${sourceText}`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });

    return {
      lessonId,
      lessonTitle: l.title,
      hasTranscript: Boolean(l.transcript),
      summary: aiSecurity.sanitizeOutput((res?.text || "").trim()),
    };
  }

  /**
   * Analyze the instructor's course syllabus and propose sharper learning objectives,
   * subtitle improvements, and missing topic suggestions.
   */
  async improveCourse({ user, courseId }) {
    if (!this.ai || !process.env.GEMINI_API_KEY) {
      throw new Error("AI service is not configured. Please check GEMINI_API_KEY.");
    }

    await this.assertInstructorOwnership(user, courseId);
    const bundle = await ragRepository.findCoursePrivateContent(courseId);
    if (!bundle) {
      const err = new Error("Course not found.");
      err.statusCode = 404;
      throw err;
    }

    const syllabus = (bundle.chapters || [])
      .map((ch, idx) => {
        const ls = (bundle.lessons || [])
          .filter((l) => String(l.chapter_id) === String(ch._id))
          .map((l) => `  - ${l.title}${l.transcript ? " [transcribed]" : ""}`)
          .join("\n");
        return `Chapter ${idx + 1}: ${ch.title}\n${ls}`;
      })
      .join("\n\n");

    const prompt = `You are a senior curriculum quality reviewer for Mentora LMS.
Review this course and return ONLY valid JSON (no markdown fences) with actionable suggestions:

Course Title: ${bundle.course.title}
Subtitle: ${bundle.course.subtitle || "(none)"}
Syllabus:
${syllabus || "(no chapters added yet)"}

JSON Schema:
{
  "suggestedSubtitle": "Compelling 1-sentence subtitle",
  "learningObjectives": ["Actionable objective 1", "Objective 2", "Objective 3", "Objective 4"],
  "curriculumSuggestions": ["Specific improvement 1", "Specific improvement 2", "Specific improvement 3"]
}`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });

    const parsed = parseJsonFromGemini(res?.text || "");
    return {
      suggestedSubtitle: aiSecurity.sanitizeOutput(String(parsed?.suggestedSubtitle || "")),
      learningObjectives: Array.isArray(parsed?.learningObjectives)
        ? parsed.learningObjectives.map((s) => aiSecurity.sanitizeOutput(String(s)))
        : [],
      curriculumSuggestions: Array.isArray(parsed?.curriculumSuggestions)
        ? parsed.curriculumSuggestions.map((s) => aiSecurity.sanitizeOutput(String(s)))
        : [],
    };
  }
}

export default new RagInstructorCopilotService();
