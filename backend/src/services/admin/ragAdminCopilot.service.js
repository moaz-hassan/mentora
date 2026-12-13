import { GoogleGenAI } from "@google/genai";
import ragRepository from "../../repositories/rag/rag.repository.js";
import embeddingService from "../rag/embedding.service.js";
import qdrantService from "../rag/qdrant.service.js";
import aiSecurity from "../ai/aiSecurity.service.js";
import { stripHTML } from "../../utils/sanitize.util.js";

const GEN_MODEL = process.env.RAG_GENERATION_MODEL || "gemini-2.5-flash";

function parseJsonResponse(raw = "") {
  const cleaned = String(raw || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
    throw new Error("AI returned an unexpected format. Please try again.");
  }
}

class RagAdminCopilotService {
  constructor() {
    try {
      this.ai = new GoogleGenAI({});
    } catch {
      this.ai = null;
    }
  }

  assertAiConfigured() {
    if (!this.ai || !process.env.GEMINI_API_KEY) {
      const err = new Error("AI service is not configured. Please check GEMINI_API_KEY.");
      err.statusCode = 503;
      throw err;
    }
  }

  /**
   * Retrieve relevant public Mentora policy/platform chunks from Qdrant (graceful fallback).
   */
  async retrievePlatformContext(query, limit = 4) {
    try {
      const vector = await embeddingService.embedQuery(query);
      const hits = await qdrantService.search(vector, {
        limit,
        filter: {
          must: [{ key: "visibility", match: { value: "public" } }],
        },
      });
      if (!hits.length) return "";
      return hits
        .map((h, i) => `[Policy/Doc ${i + 1}: ${h.payload?.title || "Mentora"}]\n${h.payload?.text || ""}`)
        .join("\n\n")
        .slice(0, 4500);
    } catch {
      return "";
    }
  }

  /**
   * 1A. On-Demand Course Approval Brief
   */
  async reviewCourse(courseId) {
    this.assertAiConfigured();

    const data = await ragRepository.findCourseForAdminReview(courseId);
    if (!data) {
      const err = new Error("Course not found.");
      err.statusCode = 404;
      throw err;
    }

    const { course, chapters, lessons } = data;
    const policyContext = await this.retrievePlatformContext(
      `Mentora course review approval standards policy ${course.categoryName} ${course.title}`,
      3
    );

    const syllabusSummary = chapters
      .map((ch, idx) => {
        const chLessons = lessons.filter((l) => String(l.chapter_id) === String(ch._id));
        const details = chLessons
          .map((l) => {
            const noteLen = stripHTML(l.content || "").length;
            const flags = [
              l.lesson_type,
              l.transcript ? "has-transcript" : null,
              noteLen > 40 ? `notes(${noteLen}c)` : "no-notes",
              l.materials?.length ? `${l.materials.length}-materials` : null,
            ]
              .filter(Boolean)
              .join(", ");
            return `  - ${l.title} [${flags}]`;
          })
          .join("\n");
        return `Chapter ${idx + 1}: ${ch.title}\n${details || "  (no lessons)"}`;
      })
      .join("\n\n")
      .slice(0, 9000);

    const prompt = `You are a Senior Quality & Compliance Reviewer for Mentora LMS.
Review this course submission on behalf of an Admin and return ONLY valid JSON (no markdown fences).

MENTORA PLATFORM POLICIES (RAG CONTEXT):
${policyContext || "Standard LMS quality: clear title/description, structured chapters & lessons, accurate metadata, no policy violations."}

COURSE SUBMISSION:
- Title: ${course.title}
- Subtitle: ${course.subtitle || "(missing)"}
- Category: ${course.categoryName}
- Level: ${course.level || "unspecified"}
- Price: $${Number(course.price || 0)}
- Status: ${course.status}
- Instructor: ${course.Instructor ? `${course.Instructor.first_name || ""} ${course.Instructor.last_name || ""}`.trim() : "Unknown"}
- Description: ${stripHTML(course.description || "").slice(0, 1500) || "(missing)"}
- Total Chapters: ${chapters.length}
- Total Lessons: ${lessons.length}

SYLLABUS:
${syllabusSummary || "(no chapters or lessons added yet)"}

JSON Schema:
{
  "qualityScore": 82,
  "suggestedDecision": "approve" | "needs_changes" | "reject",
  "summary": "2-3 sentence executive review brief for the admin.",
  "completenessChecklist": [
    { "item": "Clear title & description", "passed": true, "note": "Concise explanation" }
  ],
  "policyFlags": ["Any potential compliance or quality issues, or empty array if clean"],
  "reasoning": "Concise final recommendation explaining why."
}`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });
    const parsed = parseJsonResponse(res?.text || "");

    return {
      courseId,
      courseTitle: course.title,
      qualityScore: Math.min(100, Math.max(0, Number(parsed.qualityScore) || 0)),
      suggestedDecision: ["approve", "needs_changes", "reject"].includes(parsed.suggestedDecision)
        ? parsed.suggestedDecision
        : "needs_changes",
      summary: aiSecurity.sanitizeOutput(String(parsed.summary || "")),
      completenessChecklist: Array.isArray(parsed.completenessChecklist)
        ? parsed.completenessChecklist.map((c) => ({
            item: aiSecurity.sanitizeOutput(String(c.item || "")),
            passed: Boolean(c.passed),
            note: aiSecurity.sanitizeOutput(String(c.note || "")),
          }))
        : [],
      policyFlags: Array.isArray(parsed.policyFlags)
        ? parsed.policyFlags.map((f) => aiSecurity.sanitizeOutput(String(f)))
        : [],
      reasoning: aiSecurity.sanitizeOutput(String(parsed.reasoning || "")),
    };
  }

  /**
   * 1B. On-Demand Chapter Approval Brief
   */
  async reviewChapter(chapterId) {
    this.assertAiConfigured();

    const data = await ragRepository.findChapterForAdminReview(chapterId);
    if (!data) {
      const err = new Error("Chapter not found.");
      err.statusCode = 404;
      throw err;
    }

    const { chapter, course, lessons } = data;
    const lessonSnippets = lessons
      .map((l, idx) => {
        const notes = stripHTML(l.content || "").slice(0, 800);
        const transcript = (l.transcript || "").slice(0, 800);
        return `Lesson ${idx + 1}: ${l.title} (${l.lesson_type})\nNotes: ${notes || "(none)"}\nTranscript: ${transcript || "(none)"}\nMaterials: ${l.materials?.length || 0}`;
      })
      .join("\n\n")
      .slice(0, 9000);

    const prompt = `You are a Curriculum Quality Reviewer for Mentora LMS.
Review this pending chapter submission and return ONLY valid JSON (no markdown fences).

COURSE: ${course?.title || "Unknown Course"}
CHAPTER: ${chapter.title}
DESCRIPTION: ${chapter.description || "(none)"}
LESSONS (${lessons.length}):
${lessonSnippets || "(no lessons in this chapter)"}

JSON Schema:
{
  "qualityScore": 85,
  "suggestedDecision": "approve" | "needs_changes" | "reject",
  "summary": "2-sentence brief for the admin.",
  "completenessChecklist": [
    { "item": "Has structured lessons", "passed": true, "note": "Brief note" }
  ],
  "policyFlags": [],
  "reasoning": "Clear recommendation for the admin."
}`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });
    const parsed = parseJsonResponse(res?.text || "");

    return {
      chapterId,
      chapterTitle: chapter.title,
      courseTitle: course?.title || "",
      qualityScore: Math.min(100, Math.max(0, Number(parsed.qualityScore) || 0)),
      suggestedDecision: ["approve", "needs_changes", "reject"].includes(parsed.suggestedDecision)
        ? parsed.suggestedDecision
        : "needs_changes",
      summary: aiSecurity.sanitizeOutput(String(parsed.summary || "")),
      completenessChecklist: Array.isArray(parsed.completenessChecklist)
        ? parsed.completenessChecklist.map((c) => ({
            item: aiSecurity.sanitizeOutput(String(c.item || "")),
            passed: Boolean(c.passed),
            note: aiSecurity.sanitizeOutput(String(c.note || "")),
          }))
        : [],
      policyFlags: Array.isArray(parsed.policyFlags)
        ? parsed.policyFlags.map((f) => aiSecurity.sanitizeOutput(String(f)))
        : [],
      reasoning: aiSecurity.sanitizeOutput(String(parsed.reasoning || "")),
    };
  }

  /**
   * 2. On-Demand Instructor / Application Evaluator (with Catalog Gap Matching)
   */
  async evaluateInstructor(targetId) {
    this.assertAiConfigured();

    const [profileData, categoryCounts, policyContext] = await Promise.all([
      ragRepository.findInstructorOrApplicationForEval(targetId),
      ragRepository.findCatalogCategoryCounts(),
      this.retrievePlatformContext("Mentora become instructor requirements guidelines approval", 3),
    ]);

    if (!profileData) {
      const err = new Error("Instructor or application not found.");
      err.statusCode = 404;
      throw err;
    }

    const { user, application, courses } = profileData;
    const fullName = user
      ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
      : "Applicant";

    const catalogSummary = categoryCounts
      .map((c) => `- ${c.name}: ${c.approvedCourses} approved courses`)
      .join("\n");

    const coursesSummary = courses.length
      ? courses
          .map(
            (c) =>
              `- ${c.title} (${c.status}, ${c.enrollment_count || 0} enrollments, rating ${Number(c.average_rating || 0).toFixed(1)})`
          )
          .join("\n")
      : "(no courses created yet)";

    const prompt = `You are an Instructor Admissions & Quality Analyst for Mentora LMS.
Evaluate this instructor/applicant using Mentora's standards and current catalog gaps. Return ONLY valid JSON (no markdown fences).

MENTORA INSTRUCTOR STANDARDS (RAG CONTEXT):
${policyContext || "Instructors must demonstrate domain expertise, clear teaching motivation, and deliver high-quality structured courses."}

CURRENT MENTORA CATALOG DISTRIBUTION (categories with fewer courses = higher catalog gap opportunity):
${catalogSummary || "(no categories yet)"}

SUBJECT PROFILE:
- Name: ${fullName}
- Email: ${user?.email || "N/A"}
- Role: ${user?.role || "N/A"}
- Bio: ${user?.profile?.bio || "(none)"}
- Application Status: ${application?.status || "N/A"}
- Application Motivation: ${application?.motivation || "(none)"}
- Application Experience: ${application?.experience || "(none)"}
- Portfolio Links: ${(application?.links || []).join(", ") || "(none)"}
- Existing Courses:
${coursesSummary}

JSON Schema:
{
  "fitScore": 84,
  "recommendation": "strong_approve" | "approve" | "review_carefully" | "reject",
  "summary": "2-3 sentence evaluation brief.",
  "catalogGapMatch": "How well this instructor fills underserved categories in Mentora's catalog.",
  "strengths": ["Strength 1", "Strength 2"],
  "concerns": ["Concern or missing info, or empty array"],
  "suggestedNextSteps": ["Actionable next step for admin"]
}`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });
    const parsed = parseJsonResponse(res?.text || "");

    return {
      targetId,
      name: fullName,
      fitScore: Math.min(100, Math.max(0, Number(parsed.fitScore) || 0)),
      recommendation: ["strong_approve", "approve", "review_carefully", "reject"].includes(
        parsed.recommendation
      )
        ? parsed.recommendation
        : "review_carefully",
      summary: aiSecurity.sanitizeOutput(String(parsed.summary || "")),
      catalogGapMatch: aiSecurity.sanitizeOutput(String(parsed.catalogGapMatch || "")),
      strengths: Array.isArray(parsed.strengths)
        ? parsed.strengths.map((s) => aiSecurity.sanitizeOutput(String(s)))
        : [],
      concerns: Array.isArray(parsed.concerns)
        ? parsed.concerns.map((s) => aiSecurity.sanitizeOutput(String(s)))
        : [],
      suggestedNextSteps: Array.isArray(parsed.suggestedNextSteps)
        ? parsed.suggestedNextSteps.map((s) => aiSecurity.sanitizeOutput(String(s)))
        : [],
    };
  }

  /**
   * 3. On-Demand Report & Dispute Investigation Helper
   */
  async investigateReport(reportId) {
    this.assertAiConfigured();

    const data = await ragRepository.findReportWithContextForAdmin(reportId);
    if (!data) {
      const err = new Error("Report not found.");
      err.statusCode = 404;
      throw err;
    }

    const { report, targetContent } = data;
    const policyContext = await this.retrievePlatformContext(
      `Mentora moderation policy reports disputes refunds safety ${report.content_type} ${report.title}`,
      4
    );

    const targetText = targetContent
      ? JSON.stringify(
          {
            title: targetContent.title,
            subtitle: targetContent.subtitle,
            status: targetContent.status,
            description: stripHTML(targetContent.description || targetContent.content || "").slice(0, 1200),
          },
          null,
          2
        )
      : "(no linked content found)";

    const prompt = `You are a Trust & Safety Specialist for Mentora LMS.
Investigate this user report against Mentora policies and return ONLY valid JSON (no markdown fences).

MENTORA POLICIES (RAG CONTEXT):
${policyContext || "Investigate objectively, protect learners, warn/suspend violating content, and communicate clearly with the reporter."}

REPORT DETAILS:
- Title: ${report.title}
- Type: ${report.content_type}
- Priority / Severity: ${report.priority || "medium"} / ${report.ai_severity || "medium"}
- Current Status: ${report.status}
- Reporter: ${report.Reporter ? `${report.Reporter.first_name || ""} ${report.Reporter.last_name || ""}`.trim() : "User"} (${report.reporter_type || "student"})
- Description:
${report.description}

LINKED CONTENT:
${targetText}

JSON Schema:
{
  "severityAssessment": "low" | "medium" | "high" | "critical",
  "summary": "2-sentence objective summary of the dispute.",
  "policyAlignment": "How this relates to Mentora's policies and guidelines.",
  "recommendedStatus": "in-review" | "resolved" | "dismissed",
  "recommendedAction": "Concrete moderation action the admin should take.",
  "draftResponseToReporter": "Polite, professional message the admin can copy and send to the reporter.",
  "internalNoteDraft": "Short internal audit note for Mentora staff."
}`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });
    const parsed = parseJsonResponse(res?.text || "");

    return {
      reportId,
      severityAssessment: ["low", "medium", "high", "critical"].includes(parsed.severityAssessment)
        ? parsed.severityAssessment
        : report.ai_severity || "medium",
      summary: aiSecurity.sanitizeOutput(String(parsed.summary || "")),
      policyAlignment: aiSecurity.sanitizeOutput(String(parsed.policyAlignment || "")),
      recommendedStatus: ["in-review", "resolved", "dismissed"].includes(parsed.recommendedStatus)
        ? parsed.recommendedStatus
        : "in-review",
      recommendedAction: aiSecurity.sanitizeOutput(String(parsed.recommendedAction || "")),
      draftResponseToReporter: aiSecurity.sanitizeOutput(
        String(parsed.draftResponseToReporter || "")
      ),
      internalNoteDraft: aiSecurity.sanitizeOutput(String(parsed.internalNoteDraft || "")),
    };
  }

  /**
   * 4. On-Demand Natural-Language Analytics & Log Explorer
   */
  async exploreOperations({ scope = "analytics", question }) {
    this.assertAiConfigured();

    const safeScope = scope === "logs" ? "logs" : "analytics";
    const cleanQuestion = aiSecurity.sanitizeInput(String(question || "").trim());
    if (!cleanQuestion) {
      const err = new Error("Please enter a question to analyze.");
      err.statusCode = 400;
      throw err;
    }

    const [snapshot, platformContext] = await Promise.all([
      ragRepository.getOpsSnapshotForAdmin(safeScope),
      this.retrievePlatformContext(`Mentora admin ${safeScope} ${cleanQuestion}`, 2),
    ]);

    const prompt = `You are Mentora's Operations & Data Intelligence Analyst assisting a Platform Admin.
Answer the admin's question strictly grounded in the LIVE DATABASE SNAPSHOT below. Never invent numbers. If a metric is 0 or absent, state that clearly. Match the admin's language (English or Arabic).

LIVE ${safeScope.toUpperCase()} SNAPSHOT (from MongoDB):
${JSON.stringify(snapshot, null, 2).slice(0, 10000)}

PLATFORM CONTEXT:
${platformContext || "(none)"}

ADMIN QUESTION:
${cleanQuestion}

Return ONLY valid JSON (no markdown fences):
{
  "answer": "Clear, concise executive answer grounded in the numbers above.",
  "highlights": ["Key data point 1", "Key data point 2", "Key data point 3"],
  "suggestedActions": ["Actionable step 1", "Actionable step 2"]
}`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });
    const parsed = parseJsonResponse(res?.text || "");

    return {
      scope: safeScope,
      question: cleanQuestion,
      generatedAt: new Date().toISOString(),
      answer: aiSecurity.sanitizeOutput(String(parsed.answer || "")),
      highlights: Array.isArray(parsed.highlights)
        ? parsed.highlights.map((h) => aiSecurity.sanitizeOutput(String(h)))
        : [],
      suggestedActions: Array.isArray(parsed.suggestedActions)
        ? parsed.suggestedActions.map((a) => aiSecurity.sanitizeOutput(String(a)))
        : [],
    };
  }

  /**
   * 5. On-Demand 1-Click "Turn Gap into Knowledge" Auto-Draft
   */
  async draftGapAnswer(gapId) {
    this.assertAiConfigured();

    const gap = await ragRepository.findQueryLogById(gapId);
    if (!gap) {
      const err = new Error("Gap log not found.");
      err.statusCode = 404;
      throw err;
    }

    const existingContext = await this.retrievePlatformContext(gap.question, 4);

    const prompt = `You are a Knowledge Base Editor for Mentora LMS.
An admin wants to create an official Knowledge Base entry to answer this previously unanswered user question.
Using the existing Mentora documentation below as reference (do NOT invent unbuilt features like subscriptions, wallets, or live video calls), draft a clean, accurate, verified FAQ entry for the admin to review and edit. Match the language of the user's question (English or Arabic).

USER QUESTION:
"${gap.question}"
(Asked ${gap.hit_count || 1}x by role: ${gap.user_role || "guest"}, page: ${gap.page || "/"})

RELATED MENTORA DOCS (RAG CONTEXT):
${existingContext || "(no close existing docs found)"}

Return ONLY valid JSON (no markdown fences):
{
  "suggestedTitle": "Clean FAQ title/question",
  "suggestedCategory": "faq" | "courses" | "payments" | "certificates" | "instructors" | "account" | "policy",
  "draftAnswer": "Clear, accurate 2-4 sentence answer ready for admin review.",
  "confidenceNote": "Short note telling the admin what to verify before saving (e.g., verify refund window or specific rule)."
}`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });
    const parsed = parseJsonResponse(res?.text || "");

    return {
      gapId,
      suggestedTitle: aiSecurity.sanitizeOutput(String(parsed.suggestedTitle || gap.question)),
      suggestedCategory: aiSecurity.sanitizeOutput(String(parsed.suggestedCategory || "faq")),
      draftAnswer: aiSecurity.sanitizeOutput(String(parsed.draftAnswer || "")),
      confidenceNote: aiSecurity.sanitizeOutput(String(parsed.confidenceNote || "")),
    };
  }

  /**
   * 6. Multi-Turn Executive Admin AI Strategist & Operations Chatbot.
   * Lets the admin negotiate platform improvements, audit reports/errors,
   * spot catalog gaps, and plan growth grounded in live MongoDB + Qdrant RAG data.
   */
  async strategistChat({ adminUser, message, conversationId = null, currentPage = "/dashboard/admin" }) {
    this.assertAiConfigured();

    const cleanMessage = aiSecurity.sanitizeInput(String(message || "").trim());
    if (!cleanMessage) {
      const err = new Error("Message cannot be empty.");
      err.statusCode = 400;
      throw err;
    }

    const adminId = adminUser?.id || adminUser?._id || null;
    const adminName =
      [adminUser?.first_name, adminUser?.last_name].filter(Boolean).join(" ").trim() || "Admin";

    const [liveContext, ragDocs, existingConversation] = await Promise.all([
      ragRepository.getAdminStrategistContext(),
      this.retrievePlatformContext(`Mentora admin platform strategy ${cleanMessage}`, 4),
      conversationId ? ragRepository.findConversationById(conversationId) : Promise.resolve(null),
    ]);

    const historyMessages = existingConversation?.messages?.slice(-10) || [];
    const hasHistory = historyMessages.length > 0;
    const historyBlock = hasHistory
      ? historyMessages
          .map((m) => `${m.role === "user" ? "Admin" : "Strategist"}: ${m.content}`)
          .join("\n")
      : "";

    const prompt = `You are **Mentora Executive Strategist**, a senior AI advisor & operations copilot built exclusively for Mentora's Platform Administrators.
You are speaking with ${adminName}, currently viewing: ${currentPage}.

YOUR ROLE & TONE:
- Act like a sharp, pragmatic VP of Product & Operations who knows Mentora inside-out.
- Negotiate, challenge assumptions constructively, propose prioritized action plans (Impact vs. Effort), and help draft policies, instructor outreach, moderation decisions, or roadmap ideas.
- Match the admin's language naturally (English or Arabic).
- ${hasHistory ? "This is an ongoing conversation. Continue naturally without repeating greetings like 'Hello!'." : "Be concise, sharp, and executive."}
- NEVER invent fake metrics or unbuilt features (e.g., do not claim subscriptions, student wallets, or live video calls exist unless discussing them explicitly as future roadmap proposals).
- Whenever you reference an admin section, format it as a clickable Markdown link using these exact Mentora Admin routes:
  - [Pending Courses](/dashboard/admin/courses)
  - [Pending Chapters](/dashboard/admin/chapters/pending)
  - [Instructors](/dashboard/admin/instructors)
  - [Reports & Disputes](/dashboard/admin/reports)
  - [Analytics](/dashboard/admin/analytics)
  - [Audit & Error Logs](/dashboard/admin/logs)
  - [AI Knowledge & Gaps](/dashboard/admin/ai-knowledge)
  - [Users](/dashboard/admin/users)
  - [Categories](/dashboard/admin/categories)
  - [Coupons](/dashboard/admin/coupons)
  - [Financial](/dashboard/admin/financial)
  - [Settings](/dashboard/admin/settings)

LIVE MENTORA PLATFORM TELEMETRY (REAL MONGODB DATA):
${JSON.stringify(liveContext, null, 2).slice(0, 9000)}

MENTORA PLATFORM KNOWLEDGE (QDRANT RAG):
${ragDocs || "(standard Mentora LMS platform docs)"}

${historyBlock ? `CONVERSATION HISTORY:\n${historyBlock}\n\n` : ""}ADMIN MESSAGE:
${cleanMessage}

Respond in clean Markdown (concise paragraphs, bullet points, bold highlights, and clickable links where relevant).`;

    const res = await this.ai.models.generateContent({
      model: GEN_MODEL,
      contents: prompt,
    });

    const reply = aiSecurity.sanitizeOutput(
      (res?.text || "I could not generate a response right now. Please try again.").trim()
    );

    const savedConv = await ragRepository.appendConversationTurn(conversationId, {
      userId: adminId,
      userRole: "admin",
      userText: cleanMessage,
      assistantText: reply,
    });

    return {
      reply,
      conversationId: savedConv?.id || savedConv?._id || conversationId,
      snapshot: {
        pendingCourses: liveContext.kpis.pendingCourses,
        openReports: liveContext.kpis.openReports,
        errors24h: liveContext.kpis.errors24h,
        unansweredGaps: liveContext.topUnansweredUserQuestions.length,
      },
    };
  }
}

export default new RagAdminCopilotService();
