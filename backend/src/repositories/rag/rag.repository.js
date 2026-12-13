import RagKnowledgeItem from "../../models/rag/ragKnowledgeItem.model.js";
import RagQueryLog from "../../models/rag/ragQueryLog.model.js";
import RagConversation from "../../models/rag/ragConversation.model.js";
import Course from "../../models/courses/course.model.js";
import Chapter from "../../models/courses/chapter.model.js";
import Lesson from "../../models/courses/lesson.model.js";
import LessonMaterial from "../../models/courses/lessonMaterial.model.js";
import Category from "../../models/categories/category.model.js";
import Enrollment from "../../models/courses/enrollment.model.js";
import User from "../../models/auth/user.model.js";
import InstructorApplication from "../../models/users/instructor_application.model.js";
import Report from "../../models/reports/report.model.js";
import Quiz from "../../models/courses/quiz.model.js";
import Payment from "../../models/payments/payment.model.js";
import AuditLog from "../../models/admin/auditLog.model.js";
import ErrorLog from "../../models/admin/errorLog.model.js";
import PaymentLog from "../../models/payments/paymentLog.model.js";
import EnrollmentLog from "../../models/admin/enrollmentLog.model.js";

class RagRepository {
  // ---- Knowledge Items ----
  async createKnowledgeItem(data) {
    return await RagKnowledgeItem.create(data);
  }

  async findKnowledgeItems(filter = {}, { skip = 0, limit = 50 } = {}) {
    return await RagKnowledgeItem.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();
  }

  async countKnowledgeItems(filter = {}) {
    return await RagKnowledgeItem.countDocuments(filter).exec();
  }

  async findKnowledgeItemById(id) {
    return await RagKnowledgeItem.findById(id).exec();
  }

  async updateKnowledgeItemById(id, update) {
    return await RagKnowledgeItem.findByIdAndUpdate(
      id,
      { $set: update },
      { returnDocument: "after", runValidators: true }
    ).exec();
  }

  async deleteKnowledgeItemById(id) {
    return await RagKnowledgeItem.findByIdAndDelete(id).exec();
  }

  // ---- Query & Unanswered Gap Logs ----
  async recordQueryLog(data) {
    if (data.is_gap && data.normalized_question) {
      const existingOpen = await RagQueryLog.findOne({
        normalized_question: data.normalized_question,
        is_gap: true,
        status: "open",
      }).exec();

      if (existingOpen) {
        existingOpen.hit_count = (existingOpen.hit_count || 1) + 1;
        existingOpen.top_score = data.top_score ?? existingOpen.top_score;
        existingOpen.ai_response = data.ai_response || existingOpen.ai_response;
        existingOpen.retrieved_sources =
          data.retrieved_sources || existingOpen.retrieved_sources;
        existingOpen.page = data.page || existingOpen.page;
        return await existingOpen.save();
      }
    }

    return await RagQueryLog.create(data);
  }

  async findQueryLogById(id) {
    return await RagQueryLog.findById(id).exec();
  }

  async updateQueryLogById(id, update) {
    return await RagQueryLog.findByIdAndUpdate(
      id,
      { $set: update },
      { returnDocument: "after", runValidators: true }
    ).exec();
  }

  async findGapLogs({ status = "open", search = "", skip = 0, limit = 20 } = {}) {
    const filter = { is_gap: true };
    if (status && status !== "all") {
      filter.status = status;
    }
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.question = { $regex: escaped, $options: "i" };
    }

    const [items, total] = await Promise.all([
      RagQueryLog.find(filter)
        .sort({ hit_count: -1, updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      RagQueryLog.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async getGapStats() {
    const [openGaps, resolvedGaps, ignoredGaps, totalLogs, knowledgeCount] =
      await Promise.all([
        RagQueryLog.countDocuments({ is_gap: true, status: "open" }).exec(),
        RagQueryLog.countDocuments({ is_gap: true, status: "resolved" }).exec(),
        RagQueryLog.countDocuments({ is_gap: true, status: "ignored" }).exec(),
        RagQueryLog.countDocuments({}).exec(),
        RagKnowledgeItem.countDocuments({ is_active: true }).exec(),
      ]);

    return {
      openGaps,
      resolvedGaps,
      ignoredGaps,
      totalLogs,
      knowledgeCount,
    };
  }

  // ---- Multi-Turn Conversations ----
  async findConversationById(conversationId) {
    if (!conversationId) return null;
    return await RagConversation.findById(conversationId).exec();
  }

  async appendConversationTurn(conversationId, { userId, userRole, userText, assistantText, courseIds = [] }) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const newMessages = [
      { role: "user", content: userText, course_ids: [], timestamp: new Date() },
      {
        role: "assistant",
        content: assistantText,
        course_ids: courseIds,
        timestamp: new Date(),
      },
    ];

    if (conversationId) {
      const existing = await RagConversation.findById(conversationId).exec();
      if (existing) {
        const combined = [...existing.messages, ...newMessages].slice(-16); // Keep last 8 turns
        existing.messages = combined;
        existing.expires_at = expiresAt;
        if (userId && !existing.user_id) existing.user_id = userId;
        return await existing.save();
      }
    }

    return await RagConversation.create({
      user_id: userId || null,
      user_role: userRole || "guest",
      messages: newMessages,
      expires_at: expiresAt,
    });
  }

  // ---- Read-Only Catalog Helpers for RAG Ingestion & Card Hydration ----
  async findApprovedCoursesForIndexing(courseId = null) {
    const filter = { status: "approved" };
    if (courseId) filter._id = courseId;

    const courses = await Course.find(filter)
      .populate("Instructor", "id first_name last_name")
      .lean()
      .exec();

    if (!courses.length) return [];

    const courseIds = courses.map((c) => c._id);
    const chapters = await Chapter.find({ course_id: { $in: courseIds } })
      .sort({ order_number: 1 })
      .lean()
      .exec();

    const chapterIds = chapters.map((ch) => ch._id);
    const lessons = await Lesson.find({ chapter_id: { $in: chapterIds } })
      .select("_id chapter_id title lesson_type is_preview duration order_number")
      .sort({ order_number: 1 })
      .lean()
      .exec();

    const categories = await Category.find({}).lean().exec();
    const categoryById = new Map(categories.map((cat) => [cat._id, cat.name]));

    const lessonsByChapter = new Map();
    for (const l of lessons) {
      if (!lessonsByChapter.has(l.chapter_id)) lessonsByChapter.set(l.chapter_id, []);
      lessonsByChapter.get(l.chapter_id).push(l);
    }

    const chaptersByCourse = new Map();
    for (const ch of chapters) {
      if (!chaptersByCourse.has(ch.course_id)) chaptersByCourse.set(ch.course_id, []);
      chaptersByCourse.get(ch.course_id).push({
        ...ch,
        lessons: lessonsByChapter.get(ch._id) || [],
      });
    }

    return courses.map((c) => ({
      ...c,
      id: c._id,
      categoryName: categoryById.get(c.category) || c.category || "General",
      chapters: chaptersByCourse.get(c._id) || [],
    }));
  }

  async findApprovedCoursesByIds(courseIds = []) {
    if (!courseIds.length) return [];
    const [courses, categories] = await Promise.all([
      Course.find({ _id: { $in: courseIds }, status: "approved" })
        .populate("Instructor", "id first_name last_name")
        .lean()
        .exec(),
      Category.find({}).lean().exec(),
    ]);
    const categoryById = new Map(categories.map((cat) => [cat._id, cat.name]));
    return courses.map((c) => ({
      id: c._id,
      title: c.title,
      subtitle: c.subtitle,
      category: categoryById.get(c.category) || c.category || "Course",
      level: c.level || "beginner",
      price: Number(c.price) || 0,
      have_discount: Boolean(c.have_discount),
      discount_type: c.discount_type || null,
      discount_value: c.discount_value ?? null,
      discount_price: c.discount_price ?? null,
      average_rating: Number(c.average_rating) || 0,
      review_count: Number(c.review_count) || 0,
      enrollment_count: Number(c.enrollment_count) || 0,
      thumbnail_url: c.thumbnail_url || "",
      instructor: c.Instructor
        ? `${c.Instructor.first_name || ""} ${c.Instructor.last_name || ""}`.trim()
        : "Mentora Instructor",
    }));
  }

  async findStudentEnrolledCourseIds(studentId) {
    if (!studentId) return [];
    const enrollments = await Enrollment.find({ student_id: studentId })
      .select("course_id")
      .lean()
      .exec();
    return enrollments.map((e) => e.course_id);
  }

  async findAllCategories() {
    return await Category.find({}).lean().exec();
  }

  // ---- Phase 2: Private Course Content & Strict RBAC Entitlement Helpers ----
  async checkStudentEnrolledInCourse(studentId, courseId) {
    if (!studentId || !courseId) return false;
    const found = await Enrollment.exists({
      student_id: studentId,
      course_id: courseId,
    });
    return Boolean(found);
  }

  async findCourseBasicById(courseId) {
    if (!courseId) return null;
    return await Course.findById(courseId)
      .select("_id title subtitle instructor_id status level language category")
      .lean()
      .exec();
  }

  async findLessonWithCourseById(lessonId) {
    const lesson = await Lesson.findById(lessonId)
      .select("+plain_text +transcript +content_hash")
      .lean()
      .exec();
    if (!lesson) return null;

    const chapter = await Chapter.findById(lesson.chapter_id).lean().exec();
    const course = chapter
      ? await Course.findById(chapter.course_id)
          .select("_id title instructor_id status")
          .lean()
          .exec()
      : null;

    return { lesson, chapter, course };
  }

  async updateLessonTranscript(lessonId, { transcript, plain_text, content_hash }) {
    return await Lesson.findByIdAndUpdate(
      lessonId,
      { $set: { transcript, plain_text, content_hash } },
      { returnDocument: "after" }
    ).exec();
  }

  async updateMaterialExtractedText(materialId, { plain_text, content_hash }) {
    return await LessonMaterial.findByIdAndUpdate(
      materialId,
      { $set: { plain_text, content_hash } },
      { returnDocument: "after" }
    ).exec();
  }

  async findCoursePrivateContent(courseId) {
    const course = await Course.findById(courseId)
      .select("_id title subtitle instructor_id status")
      .lean()
      .exec();
    if (!course) return null;

    const chapters = await Chapter.find({ course_id: courseId })
      .sort({ order_number: 1 })
      .lean()
      .exec();

    const chapterIds = chapters.map((c) => c._id);
    const lessons = await Lesson.find({ chapter_id: { $in: chapterIds } })
      .select("+plain_text +transcript +content_hash")
      .sort({ order_number: 1 })
      .lean()
      .exec();

    const lessonIds = lessons.map((l) => l._id);
    const materials = await LessonMaterial.find({ lesson_id: { $in: lessonIds } })
      .select("+plain_text +content_hash")
      .sort({ order_number: 1 })
      .lean()
      .exec();

    const materialsByLesson = new Map();
    for (const m of materials) {
      if (!materialsByLesson.has(m.lesson_id)) materialsByLesson.set(m.lesson_id, []);
      materialsByLesson.get(m.lesson_id).push(m);
    }

    const chapterById = new Map(chapters.map((c) => [c._id, c]));

    return {
      course,
      chapters,
      lessons: lessons.map((l) => ({
        ...l,
        id: l._id,
        chapter_title: chapterById.get(l.chapter_id)?.title || "Chapter",
        materials: materialsByLesson.get(l._id) || [],
      })),
    };
  }

  // ---- Phase 4: Admin On-Demand RAG Copilot Data Helpers ----
  async findCourseForAdminReview(courseId) {
    const course = await Course.findById(courseId)
      .populate("Instructor", "id first_name last_name email")
      .lean()
      .exec();
    if (!course) return null;

    const bundle = await this.findCoursePrivateContent(courseId);
    const category = course.category
      ? await Category.findById(course.category).lean().exec()
      : null;

    return {
      course: {
        ...course,
        id: course._id,
        categoryName: category?.name || course.category || "Uncategorized",
      },
      chapters: bundle?.chapters || [],
      lessons: bundle?.lessons || [],
    };
  }

  async findChapterForAdminReview(chapterId) {
    const chapter = await Chapter.findById(chapterId).lean().exec();
    if (!chapter) return null;

    const course = await Course.findById(chapter.course_id)
      .populate("Instructor", "id first_name last_name email")
      .lean()
      .exec();

    const lessons = await Lesson.find({ chapter_id: chapterId })
      .select("+plain_text +transcript +content_hash")
      .sort({ order_number: 1 })
      .lean()
      .exec();

    const lessonIds = lessons.map((l) => l._id);
    const materials = await LessonMaterial.find({ lesson_id: { $in: lessonIds } })
      .select("+plain_text +content_hash")
      .lean()
      .exec();

    const materialsByLesson = new Map();
    for (const m of materials) {
      if (!materialsByLesson.has(m.lesson_id)) materialsByLesson.set(m.lesson_id, []);
      materialsByLesson.get(m.lesson_id).push(m);
    }

    return {
      chapter,
      course,
      lessons: lessons.map((l) => ({
        ...l,
        id: l._id,
        materials: materialsByLesson.get(l._id) || [],
      })),
    };
  }

  async findInstructorOrApplicationForEval(targetId) {
    // 1. Check if targetId is an InstructorApplication ID
    let application = await InstructorApplication.findById(targetId)
      .populate("user_id", "id first_name last_name email role profile createdAt")
      .lean()
      .exec();

    let user = null;
    if (application) {
      user = application.user_id && typeof application.user_id === "object"
        ? application.user_id
        : await User.findById(application.user_id)
            .select("id first_name last_name email role profile createdAt")
            .lean()
            .exec();
    } else {
      // 2. Otherwise treat targetId as a User ID (instructor or applicant)
      user = await User.findById(targetId)
        .select("id first_name last_name email role profile createdAt")
        .lean()
        .exec();

      if (user) {
        application = await InstructorApplication.findOne({ user_id: user._id })
          .sort({ createdAt: -1 })
          .lean()
          .exec();
      }
    }

    if (!user && !application) return null;

    const userId = user?._id || application?.user_id;
    const courses = userId
      ? await Course.find({ instructor_id: userId })
          .select("_id title subtitle status level price average_rating review_count enrollment_count category")
          .lean()
          .exec()
      : [];

    return { user, application, courses };
  }

  async findCatalogCategoryCounts() {
    const [categories, counts] = await Promise.all([
      Category.find({}).select("_id name").lean().exec(),
      Course.aggregate([
        { $match: { status: "approved" } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    return categories.map((cat) => ({
      name: cat.name,
      approvedCourses: countMap.get(String(cat._id)) || 0,
    }));
  }

  async findReportWithContextForAdmin(reportId) {
    const report = await Report.findById(reportId)
      .populate("Reporter", "id first_name last_name email role")
      .populate("Reviewer", "id first_name last_name email")
      .lean()
      .exec();
    if (!report) return null;

    let targetContent = null;
    if (report.content_reference) {
      const type = String(report.content_type || "").toLowerCase();
      if (type === "course") {
        targetContent = await Course.findById(report.content_reference)
          .select("_id title subtitle description status price instructor_id")
          .lean()
          .exec();
      } else if (type === "lesson") {
        targetContent = await Lesson.findById(report.content_reference)
          .select("_id title content lesson_type")
          .lean()
          .exec();
      } else if (type === "quiz") {
        targetContent = await Quiz.findById(report.content_reference)
          .select("_id title questions")
          .lean()
          .exec();
      }
    }

    return { report, targetContent };
  }

  async getOpsSnapshotForAdmin(scope = "analytics") {
    const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    if (scope === "logs") {
      const [
        totalErrors,
        errors24h,
        recentErrors,
        recentAudits,
        recentPaymentLogs,
        recentEnrollmentLogs,
      ] = await Promise.all([
        ErrorLog.countDocuments({}).exec(),
        ErrorLog.countDocuments({ createdAt: { $gte: since24h } }).exec(),
        ErrorLog.find({})
          .sort({ createdAt: -1 })
          .limit(15)
          .select("error_type message endpoint status_code createdAt")
          .lean()
          .exec(),
        AuditLog.find({})
          .sort({ createdAt: -1 })
          .limit(15)
          .select("action_type resource_type description createdAt")
          .lean()
          .exec(),
        PaymentLog.find({})
          .sort({ createdAt: -1 })
          .limit(15)
          .select("status amount currency event_type error_message createdAt")
          .lean()
          .exec(),
        EnrollmentLog.find({})
          .sort({ createdAt: -1 })
          .limit(10)
          .select("enrollment_source payment_status createdAt")
          .lean()
          .exec(),
      ]);

      return {
        scope: "logs",
        totalErrors,
        errors24h,
        recentErrors,
        recentAudits,
        recentPaymentLogs,
        recentEnrollmentLogs,
      };
    }

    // Default: analytics snapshot
    const [
      totalUsers,
      newUsers7d,
      totalCourses,
      approvedCourses,
      pendingCourses,
      totalEnrollments,
      enrollments7d,
      openReports,
      pendingApplications,
      revenueAgg,
      topCourses,
    ] = await Promise.all([
      User.countDocuments({}).exec(),
      User.countDocuments({ createdAt: { $gte: since7d } }).exec(),
      Course.countDocuments({}).exec(),
      Course.countDocuments({ status: "approved" }).exec(),
      Course.countDocuments({ status: "pending" }).exec(),
      Enrollment.countDocuments({}).exec(),
      Enrollment.countDocuments({ createdAt: { $gte: since7d } }).exec(),
      Report.countDocuments({ status: { $in: ["pending", "in-review"] } }).exec(),
      InstructorApplication.countDocuments({ status: "pending" }).exec(),
      Payment.aggregate([
        { $match: { status: "completed" } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]),
      Course.find({ status: "approved" })
        .sort({ enrollment_count: -1 })
        .limit(5)
        .select("title price enrollment_count average_rating")
        .lean()
        .exec(),
    ]);

    return {
      scope: "analytics",
      totalUsers,
      newUsers7d,
      totalCourses,
      approvedCourses,
      pendingCourses,
      totalEnrollments,
      enrollments7d,
      openReports,
      pendingApplications,
      totalRevenue: revenueAgg?.[0]?.totalRevenue || 0,
      completedPayments: revenueAgg?.[0]?.count || 0,
      topCourses,
    };
  }

  /**
   * Comprehensive live operational snapshot for the Admin AI Strategist Chatbot.
   * Gives the chatbot real visibility into growth, catalog gaps, moderation reports,
   * system errors, and AI unanswered questions so the admin can negotiate strategy
   * grounded in actual Mentora data.
   */
  async getAdminStrategistContext() {
    const [analyticsSnap, logsSnap, categoryCounts, recentReports, topOpenGaps] =
      await Promise.all([
        this.getOpsSnapshotForAdmin("analytics"),
        this.getOpsSnapshotForAdmin("logs"),
        this.findCatalogCategoryCounts(),
        Report.find({ status: { $in: ["pending", "in-review"] } })
          .sort({ createdAt: -1 })
          .limit(8)
          .select("_id title content_type priority ai_severity status createdAt")
          .lean()
          .exec(),
        RagQueryLog.find({ is_gap: true, status: "open" })
          .sort({ hit_count: -1, updatedAt: -1 })
          .limit(6)
          .select("question hit_count user_role page gap_reason")
          .lean()
          .exec(),
      ]);

    const underservedCategories = [...categoryCounts]
      .sort((a, b) => a.approvedCourses - b.approvedCourses)
      .slice(0, 6);

    return {
      kpis: {
        totalUsers: analyticsSnap.totalUsers,
        newUsers7d: analyticsSnap.newUsers7d,
        totalCourses: analyticsSnap.totalCourses,
        approvedCourses: analyticsSnap.approvedCourses,
        pendingCourses: analyticsSnap.pendingCourses,
        totalEnrollments: analyticsSnap.totalEnrollments,
        enrollments7d: analyticsSnap.enrollments7d,
        totalRevenue: analyticsSnap.totalRevenue,
        completedPayments: analyticsSnap.completedPayments,
        openReports: analyticsSnap.openReports,
        pendingInstructorApplications: analyticsSnap.pendingApplications,
        errors24h: logsSnap.errors24h,
        totalErrors: logsSnap.totalErrors,
      },
      topCourses: analyticsSnap.topCourses || [],
      underservedCategories,
      openReportsSample: recentReports.map((r) => ({
        id: r._id,
        title: r.title,
        type: r.content_type,
        severity: r.ai_severity || r.priority || "medium",
        status: r.status,
      })),
      recentErrorsSample: (logsSnap.recentErrors || []).slice(0, 5).map((e) => ({
        type: e.error_type,
        message: String(e.message || "").slice(0, 140),
        endpoint: e.endpoint,
        status: e.status_code,
      })),
      topUnansweredUserQuestions: topOpenGaps.map((g) => ({
        question: g.question,
        askedCount: g.hit_count || 1,
        role: g.user_role,
        page: g.page,
      })),
    };
  }
}

export default new RagRepository();
