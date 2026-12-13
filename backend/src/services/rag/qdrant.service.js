import { QdrantClient } from "@qdrant/js-client-rest";
import crypto from "node:crypto";

const COLLECTION_NAME = process.env.QDRANT_COLLECTION || "mentora_knowledge";
const VECTOR_SIZE = Number(process.env.RAG_VECTOR_DIM) || 768;

/**
 * Deterministic UUID derived from a string key so Qdrant upserts are idempotent.
 */
export function deterministicUuid(key) {
  const hex = crypto.createHash("sha256").update(String(key)).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

class QdrantService {
  constructor() {
    this.url = process.env.QDRANT_URL || "http://localhost:6333";
    this.apiKey = process.env.QDRANT_API_KEY || undefined;
    this.collectionName = COLLECTION_NAME;
    this.vectorSize = VECTOR_SIZE;
    this.client = new QdrantClient({
      url: this.url,
      ...(this.apiKey ? { apiKey: this.apiKey } : {}),
    });
    this.collectionReady = false;
  }

  async ensureCollection() {
    if (this.collectionReady) return true;

    const { collections } = await this.client.getCollections();
    const exists = collections.some((c) => c.name === this.collectionName);

    if (!exists) {
      await this.client.createCollection(this.collectionName, {
        vectors: {
          size: this.vectorSize,
          distance: "Cosine",
        },
      });

      const payloadIndexes = [
        { field_name: "visibility", field_schema: "keyword" },
        { field_name: "source_type", field_schema: "keyword" },
        { field_name: "source_id", field_schema: "keyword" },
        { field_name: "course_id", field_schema: "keyword" },
        { field_name: "category", field_schema: "keyword" },
        { field_name: "level", field_schema: "keyword" },
        { field_name: "price", field_schema: "float" },
      ];

      for (const idx of payloadIndexes) {
        try {
          await this.client.createPayloadIndex(this.collectionName, idx);
        } catch {
          // Index may already exist
        }
      }
    }

    this.collectionReady = true;
    return true;
  }

  async isHealthy() {
    try {
      await this.client.getCollections();
      return true;
    } catch {
      return false;
    }
  }

  async getCollectionStats() {
    try {
      await this.ensureCollection();
      const info = await this.client.getCollection(this.collectionName);
      return {
        available: true,
        collection: this.collectionName,
        pointsCount: info.points_count ?? 0,
        indexedVectorsCount: info.indexed_vectors_count ?? info.points_count ?? 0,
        status: info.status || "green",
      };
    } catch (error) {
      return {
        available: false,
        collection: this.collectionName,
        pointsCount: 0,
        error: error.message,
      };
    }
  }

  async upsertPoints(points = []) {
    if (!points.length) return;
    await this.ensureCollection();

    const batchSize = 64;
    for (let i = 0; i < points.length; i += batchSize) {
      const batch = points.slice(i, i + batchSize);
      const qdrantUpsert = this.client["upsert"].bind(this.client);
      await qdrantUpsert(this.collectionName, {
        wait: true,
        points: batch,
      });
    }
  }

  async deleteBySource(sourceType, sourceId) {
    await this.ensureCollection();
    await this.client.delete(this.collectionName, {
      wait: true,
      filter: {
        must: [
          { key: "source_type", match: { value: sourceType } },
          { key: "source_id", match: { value: String(sourceId) } },
        ],
      },
    });
  }

  async deleteByCourseId(courseId) {
    await this.ensureCollection();
    await this.client.delete(this.collectionName, {
      wait: true,
      filter: {
        must: [{ key: "course_id", match: { value: String(courseId) } }],
      },
    });
  }

  async search({ vector, limit = 6, filter = null, scoreThreshold = 0.0 }) {
    await this.ensureCollection();
    const response = await this.client.query(this.collectionName, {
      query: vector,
      limit,
      with_payload: true,
      ...(filter ? { filter } : {}),
      ...(scoreThreshold > 0 ? { score_threshold: scoreThreshold } : {}),
    });

    const points = Array.isArray(response) ? response : response?.points || [];

    return points.map((r) => ({
      id: r.id,
      score: Number(r.score) || 0,
      payload: r.payload || {},
    }));
  }
}

export default new QdrantService();
