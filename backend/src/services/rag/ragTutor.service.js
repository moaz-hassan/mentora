import { GoogleGenAI } from "@google/genai";
import ragRepository from "../../repositories/rag/rag.repository.js";
import qdrantService from "./qdrant.service.js";
import embeddingService from "./embedding.service.js";
import aiSecurity from "../ai/aiSecurity.service.js";

const GEN_MODEL = process.env.RAG_GENERATION_MODEL || "gemini-2.5-flash";

class RagTutorService {
  constructor() {
    try {
      this.ai = new GoogleGenAI({});
    } catch {
      this.ai = null;
    }
  }

  /**
   * Strict server-side RBAC check:
   * Only an enrolled student, the owning instructor, or an admin may query a course's Study Tutor!
   */
  async assertCourseAccess(user, courseId) {
    if (!user) {
      const err = new Error("Authentication required to use the AI Study Tutor.");
      err.statusCode = 401;
      throw err;
    }

    const course = await ragRepository.findCourseBasicById(courseId);
    if (!course) {
      const err = new Error("Course not found.");
      err.statusCode = 404;
      throw err;
    }

    const userId = user.id || user._id;
    const isAdmin = user.role === "admin";
    const isInstructorOwner =
      user.role === "instructor" && String(course.instructor_id) === String(userId);

    if (isAdmin || isInstructorOwner) {
      return course;
    }

    const isEnrolled = await ragRepository.checkStudentEnrolledInCourse(userId, courseId);
    if (!isEnrolled) {
      const err = new Error("You must be enrolled in this course to access its AI Study Tutor.");
      err.statusCode = 403;
      throw err;
    }

    return course;
  }

  /**
   * In-Course AI Study Tutor pipeline:
   * - Verifies enrollment/ownership/admin RBAC
   * - Searches Qdrant scoped strictly to `course_id` (both lesson transcripts, lesson notes, PDFs, & syllabus)
   * - Also injects the active lesson's direct notes/transcript if available (instant accuracy even before backfill!)
   * - Supports modes: "qa" | "summarize" | "practice_quiz"
   * - Returns grounded answer + clickable lesson/material citations
   */
  async askTutor({
    user,
    courseId,
    lessonId = null,
    message,
    mode = "qa",
    conversationId = null,
  }) {
    if (!this.ai || !process.env.GEMINI_API_KEY) {
      throw new Error("AI service is not configured. Please check GEMINI_API_KEY.");
    }

    const course = await this.assertCourseAccess(user, courseId);
    const sanitizedMessage = aiSecurity.sanitizeInput(message);
    const userId = user.id || user._id;

    // Load recent conversation history for multi-turn study sessions
    const conversation = conversationId
      ? await ragRepository.findConversationById(conversationId)
      : null;
    const recentHistory = (conversation?.messages || []).slice(-6);

    // Fetch active lesson metadata & direct notes/transcript as immediate fallback context
    let activeLessonInfo = null;
    if (lessonId) {
      activeLessonInfo = await ragRepository.findLessonWithCourseById(lessonId);
    }

    // Search Qdrant strictly scoped to this `course_id`
    let matches = [];
    try {
      const queryText =
        activeLessonInfo?.lesson?.title && sanitizedMessage.length < 40
          ? `${activeLessonInfo.lesson.title}: ${sanitizedMessage}`
          : sanitizedMessage;

      const queryVector = await embeddingService.embedText(queryText, "RETRIEVAL_QUERY");
      matches = await qdrantService.search({
        vector: queryVector,
        limit: 8,
        filter: {
          must: [{ key: "course_id", match: { value: String(courseId) } }],
        },
      });
    } catch (err) {
      console.warn("Tutor Qdrant search unavailable:", err.message);
    }

    // Prioritize chunks from the current lesson when relevant
    if (lessonId && matches.length > 0) {
      matches.sort((a, b) => {
        const aBoost = a.payload?.lesson_id === lessonId ? 0.08 : 0;
        const bBoost = b.payload?.lesson_id === lessonId ? 0.08 : 0;
        return b.score + bBoost - (a.score + aBoost);
      });
    }

    const topChunks = matches.slice(0, 6);
    const contextParts = topChunks.map(
      (m, i) =>
        `[Source ${i + 1} | ${m.payload.source_type} | ${m.payload.title || course.title}]\n${m.payload.text}`
    );

    // Inject active lesson content/transcript directly if not already represented in topChunks
    if (activeLessonInfo?.lesson) {
      const l = activeLessonInfo.lesson;
      const alreadyHasLesson = topChunks.some((m) => m.payload?.lesson_id === l._id);
      if (!alreadyHasLesson && (l.transcript || l.plain_text || l.content)) {
        const directText = (l.transcript || l.plain_text || l.content || "").slice(0, 4000);
        contextParts.unshift(
          `[Current Lesson | ${activeLessonInfo.chapter?.title || "Chapter"} — ${l.title}]\n${directText}`
        );
      }
    }

    const contextBlock = contextParts.length
      ? contextParts.join("\n\n---\n\n")
      : `Course Title: ${course.title}\nSubtitle: ${course.subtitle || ""}\n(No detailed lesson transcript or material has been indexed yet for this lesson.)`;

    const historyBlock = recentHistory.length
      ? recentHistory
          .map((m) => `${m.role === "user" ? "Student" : "Tutor"}: ${m.content}`)
          .join("\n")
      : "None";

    const modeGuidance =
      mode === "summarize"
        ? "Provide a structured, concise summary of the lesson with 3-5 clear bullet takeaways."
        : "Answer the student's question clearly, step by step, using examples grounded in the course material.";

    const systemPrompt = `You are the Mentora AI Study Tutor for the course "${course.title}".

RULES:
1. Ground your explanation strictly in the Course Context below. If the course material doesn't cover a detail, be transparent and explain clearly what *is* covered in this course.
2. ${recentHistory.length > 0 ? "This is an ongoing study session—do NOT greet the student again; answer directly." : "Be encouraging, clear, and concise."}
3. ${modeGuidance}
4. Reply in the same language the student uses (English or Arabic).
5. Reference the relevant chapter/lesson or material name naturally when helpful.`;

    const prompt = `${systemPrompt}

CURRENT LESSON:
${activeLessonInfo?.lesson ? `${activeLessonInfo.chapter?.title || "Chapter"} → ${activeLessonInfo.lesson.title}` : "Course Overview"}

RECENT STUDY CHAT:
${historyBlock}

COURSE CONTEXT:
${contextBlock}

STUDENT QUESTION:
${sanitizedMessage}`;

    const genRes = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });

    const answer = aiSecurity.sanitizeOutput(
      (genRes?.text || "I couldn't generate a study response right now. Please try again.").trim()
    );

    // Deduplicated clickable citations for the Learning Player
    const citations = [];
    const seen = new Set();
    for (const m of topChunks) {
      if (!m.payload?.lesson_id && !m.payload?.material_name) continue;
      const key = `${m.payload.lesson_id || ""}:${m.payload.material_name || ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      citations.push({
        lessonId: m.payload.lesson_id || null,
        lessonTitle: m.payload.lesson_title || m.payload.title || "Lesson",
        chapterTitle: m.payload.chapter_title || "",
        sourceType: m.payload.source_type,
        materialName: m.payload.material_name || null,
      });
    }

    const savedConv = await ragRepository.appendConversationTurn(conversationId, {
      userId,
      userRole: user.role,
      userText: sanitizedMessage,
      assistantText: answer,
      courseIds: [String(courseId)],
    });

    return {
      response: answer,
      citations: citations.slice(0, 4),
      conversationId: savedConv.id || savedConv._id,
      timestamp: new Date(),
    };
  }
}

export default new RagTutorService();
