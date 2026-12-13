import geminiService from "../../services/ai/gemini.service.js";
import ragAdvisorService from "../../services/rag/ragAdvisor.service.js";
import ragTutorService from "../../services/rag/ragTutor.service.js";
import ragIngestionService from "../../services/rag/ragIngestion.service.js";
import ragInstructorCopilotService from "../../services/rag/ragInstructorCopilot.service.js";


export const chat = async (req, res) => {
  try {
    const { message, context, conversationId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Message is required",
      });
    }

    const result = await ragAdvisorService.ask({
      message,
      user: req.user || null,
      page: context?.page || "/",
      conversationId: conversationId || context?.conversationId || null,
    });

    res.json({
      success: true,
      response: result.response,
      courses: result.courses,
      sources: result.sources,
      conversationId: result.conversationId,
      logId: result.logId,
      confidence: result.confidence,
      timestamp: result.timestamp,
    });
  } catch (error) {
    console.error("Chat error:", error);
    
    let statusCode = 500;
    let errorMessage = "Failed to generate AI response";

    if (error.message.includes("not configured")) {
      statusCode = 503;
      errorMessage = "AI service is not available";
    } else if (error.message.includes("security") || error.message.includes("malicious")) {
      statusCode = 403;
      errorMessage = "Request blocked for security reasons";
    }

    res.status(statusCode).json({
      success: false,
      error: errorMessage,
      message: error.message,
    });
  }
};

export const submitChatFeedback = async (req, res) => {
  try {
    const { logId, feedback } = req.body;
    const updated = await ragAdvisorService.recordFeedback({ logId, feedback });
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Chat log entry not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Feedback recorded",
      data: { id: updated.id || updated._id, feedback: updated.feedback, is_gap: updated.is_gap },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to record feedback",
    });
  }
};

export const tutorChat = async (req, res) => {
  try {
    const { courseId, lessonId, message, mode = "qa", conversationId } = req.body;
    const result = await ragTutorService.askTutor({
      user: req.user,
      courseId,
      lessonId: lessonId || null,
      message,
      mode,
      conversationId: conversationId || null,
    });

    res.status(200).json({
      success: true,
      response: result.response,
      citations: result.citations,
      conversationId: result.conversationId,
      timestamp: result.timestamp,
    });
  } catch (error) {
    const statusCode = error.statusCode || (error.message.includes("not configured") ? 503 : 500);
    res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to generate tutor response",
    });
  }
};

export const transcribeLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { language } = req.body || {};
    const data = await ragIngestionService.transcribeAndIndexLesson(lessonId, language || null);
    res.status(200).json({
      success: true,
      message: "Lesson transcribed and indexed into course RAG knowledge",
      data,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || "Lesson transcription failed",
    });
  }
};

export const copilotGenerateQuiz = async (req, res) => {
  try {
    const { courseId, chapterId, questionCount, difficulty } = req.body;
    const data = await ragInstructorCopilotService.generateChapterQuiz({
      user: req.user,
      courseId,
      chapterId,
      questionCount,
      difficulty,
    });
    res.status(200).json({
      success: true,
      message: "Quiz draft generated from chapter content",
      data,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to generate quiz draft",
    });
  }
};

export const copilotSummarizeLesson = async (req, res) => {
  try {
    const { courseId, lessonId } = req.body;
    const data = await ragInstructorCopilotService.summarizeLesson({
      user: req.user,
      courseId,
      lessonId,
    });
    res.status(200).json({
      success: true,
      message: "Lesson summary generated",
      data,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to summarize lesson",
    });
  }
};

export const copilotImproveCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const data = await ragInstructorCopilotService.improveCourse({
      user: req.user,
      courseId,
    });
    res.status(200).json({
      success: true,
      message: "Course improvement suggestions generated",
      data,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to analyze course",
    });
  }
};


export const analyze = async (req, res) => {
  try {
    const { content, analysisType } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        error: "Content is required",
      });
    }

    if (!["moderation", "summary", "insights", "categorization"].includes(analysisType)) {
      return res.status(400).json({
        success: false,
        error: "Invalid analysis type",
      });
    }

    const analysis = await geminiService.analyzeContent(content, analysisType);

    res.json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error("Analysis error:", error);
    res.status(500).json({
      success: false,
      error: "Analysis failed",
      message: error.message,
    });
  }
};


export const suggest = async (req, res) => {
  try {
    const { context } = req.body;

    if (!context) {
      return res.status(400).json({
        success: false,
        error: "Context is required",
      });
    }

    const suggestions = await geminiService.generateSuggestions(context);

    res.json({
      success: true,
      suggestions,
    });
  } catch (error) {
    console.error("Suggestion error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to generate suggestions",
      message: error.message,
    });
  }
};


export const getExamples = async (req, res) => {
  try {
    const userRole = req.user?.role || "guest";
    const examples = geminiService.getExampleQuestions(userRole);

    res.json({
      success: true,
      examples,
    });
  } catch (error) {
    console.error("Examples error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to get examples",
      message: error.message,
    });
  }
};
