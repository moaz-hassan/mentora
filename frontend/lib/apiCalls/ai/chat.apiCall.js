import apiClient, { extractApiError } from "@/lib/apiClient";

const req = async (promise) => {
  try {
    const res = await promise;
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, "An error occurred"));
  }
};

export default async function chat(message, context = {}, conversationId = null) {
  return await req(
    apiClient.post("/api/ai/chat", { message, context, conversationId })
  );
}

export async function submitChatFeedback(logId, feedback) {
  return await req(
    apiClient.post("/api/ai/chat/feedback", { logId, feedback })
  );
}

export async function tutorChat({
  courseId,
  lessonId = null,
  message,
  mode = "qa",
  conversationId = null,
}) {
  return await req(
    apiClient.post("/api/ai/tutor/chat", {
      courseId,
      lessonId,
      message,
      mode,
      conversationId,
    })
  );
}

export async function transcribeLessonVideo(lessonId, language = null) {
  return await req(
    apiClient.post(`/api/ai/tutor/transcribe/${lessonId}`, { language })
  );
}

export async function copilotGenerateQuiz({
  courseId,
  chapterId,
  questionCount = 5,
  difficulty = "medium",
}) {
  return await req(
    apiClient.post("/api/ai/copilot/generate-quiz", {
      courseId,
      chapterId,
      questionCount,
      difficulty,
    })
  );
}

export async function copilotSummarizeLesson({ courseId, lessonId }) {
  return await req(
    apiClient.post("/api/ai/copilot/summarize-lesson", { courseId, lessonId })
  );
}

export async function copilotImproveCourse({ courseId }) {
  return await req(
    apiClient.post("/api/ai/copilot/improve-course", { courseId })
  );
}
