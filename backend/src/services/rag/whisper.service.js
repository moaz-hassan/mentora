/**
 * Client for the free local Docker `faster-whisper` transcription microservice.
 * Derives a compact MP3 audio URL from Cloudinary when `video_public_id` is available
 * so transcription is fast and lightweight (supports English + Arabic automatically).
 */

const WHISPER_URL = process.env.WHISPER_URL || "http://localhost:8001";

export function buildAudioUrlForLesson(lesson) {
  if (!lesson) return null;

  // If Cloudinary public_id is stored, request lightweight audio-only MP3 stream
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (lesson.video_public_id && cloudName) {
    return `https://res.cloudinary.com/${cloudName}/video/upload/f_mp3,q_auto:low/${lesson.video_public_id}.mp3`;
  }

  // Fallback to direct video_url (if it's a Cloudinary URL, swap to f_mp3)
  if (lesson.video_url) {
    if (lesson.video_url.includes("res.cloudinary.com") && lesson.video_url.includes("/video/upload/")) {
      return lesson.video_url
        .replace("/video/upload/", "/video/upload/f_mp3,q_auto:low/")
        .replace(/\.[a-z0-9]+(\?.*)?$/i, ".mp3");
    }
    return lesson.video_url;
  }

  return null;
}

class WhisperService {
  async isHealthy() {
    try {
      const res = await fetch(`${WHISPER_URL}/health`, { signal: AbortSignal.timeout(3000) });
      return res.ok;
    } catch {
      return false;
    }
  }

  async transcribeAudioUrl(audioUrl, language = null) {
    const res = await fetch(`${WHISPER_URL}/transcribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        audio_url: audioUrl,
        ...(language ? { language } : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Whisper service error (${res.status}): ${errText}`);
    }

    return await res.json();
  }
}

export default new WhisperService();
