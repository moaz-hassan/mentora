import os
import tempfile
from typing import Optional
import httpx
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from faster_whisper import WhisperModel

MODEL_NAME = os.getenv("WHISPER_MODEL", "small")
COMPUTE_TYPE = os.getenv("WHISPER_COMPUTE_TYPE", "int8")
DEVICE = os.getenv("WHISPER_DEVICE", "cpu")

app = FastAPI(title="Mentora Local Whisper Transcription Service", version="1.0.0")

_model: Optional[WhisperModel] = None


def get_model() -> WhisperModel:
    global _model
    if _model is None:
        _model = WhisperModel(MODEL_NAME, device=DEVICE, compute_type=COMPUTE_TYPE)
    return _model


class TranscribeRequest(BaseModel):
    audio_url: str
    language: Optional[str] = None  # Auto-detect (supports English & Arabic)


@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_NAME, "device": DEVICE}


@app.post("/transcribe")
async def transcribe(req: TranscribeRequest):
    if not req.audio_url or not req.audio_url.startswith(("http://", "https://")):
        raise HTTPException(status_code=400, detail="Valid audio_url is required")

    tmp_path = None
    try:
        async with httpx.AsyncClient(timeout=180.0, follow_redirects=True) as client:
            resp = await client.get(req.audio_url)
            if resp.status_code != 200:
                raise HTTPException(
                    status_code=502,
                    detail=f"Failed to download audio ({resp.status_code})",
                )
            with tempfile.NamedTemporaryFile(delete=False, suffix=".audio") as tmp:
                tmp.write(resp.content)
                tmp_path = tmp.name

        model = get_model()
        segments_iter, info = model.transcribe(
            tmp_path,
            language=req.language or None,
            vad_filter=True,
            beam_size=5,
        )

        segments = []
        text_parts = []
        for seg in segments_iter:
            clean = seg.text.strip()
            if not clean:
                continue
            segments.append(
                {
                    "start": round(float(seg.start), 2),
                    "end": round(float(seg.end), 2),
                    "text": clean,
                }
            )
            text_parts.append(clean)

        return {
            "success": True,
            "language": getattr(info, "language", None),
            "duration": round(float(getattr(info, "duration", 0.0)), 2),
            "text": " ".join(text_parts),
            "segments": segments,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {exc}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass
