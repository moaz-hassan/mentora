import { GoogleGenAI } from "@google/genai";

const EMBEDDING_MODEL = process.env.RAG_EMBEDDING_MODEL || "gemini-embedding-001";
const VECTOR_DIM = Number(process.env.RAG_VECTOR_DIM) || 768;

class EmbeddingService {
  constructor() {
    try {
      this.ai = new GoogleGenAI({});
      this.initialized = Boolean(process.env.GEMINI_API_KEY);
    } catch {
      this.ai = null;
      this.initialized = false;
    }
  }

  isConfigured() {
    return Boolean(this.ai && process.env.GEMINI_API_KEY);
  }

  async embedText(text, taskType = "RETRIEVAL_DOCUMENT") {
    if (!this.isConfigured()) {
      throw new Error("GEMINI_API_KEY is not configured for embeddings.");
    }
    const clean = String(text || "").trim();
    if (!clean) {
      throw new Error("Cannot embed empty text.");
    }

    const res = await this.ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: clean,
      config: {
        outputDimensionality: VECTOR_DIM,
        taskType,
      },
    });

    const values = res?.embeddings?.[0]?.values || res?.embedding?.values;
    if (!Array.isArray(values) || values.length === 0) {
      throw new Error("Gemini returned empty embedding vector.");
    }
    return values;
  }

  async embedBatch(texts = [], taskType = "RETRIEVAL_DOCUMENT") {
    const vectors = [];
    for (const t of texts) {
      const vec = await this.embedText(t, taskType);
      vectors.push(vec);
    }
    return vectors;
  }
}

export default new EmbeddingService();
