import dotenv from "dotenv";
import { connectDB, mongoose } from "../src/config/db.js";
import ragIngestionService from "../src/services/rag/ragIngestion.service.js";
import qdrantService from "../src/services/rag/qdrant.service.js";

dotenv.config();

async function runBackfill() {
  try {
    console.log("🚀 Starting Mentora RAG Backfill...");
    await connectDB();

    const healthy = await qdrantService.isHealthy();
    if (!healthy) {
      console.error("❌ Qdrant is not reachable at", qdrantService.url);
      console.error("   Run `npm run docker:up` in backend/ to start Qdrant first.");
      process.exit(1);
    }

    const summary = await ragIngestionService.fullReindex();
    console.log("✅ RAG Backfill Complete:", JSON.stringify(summary, null, 2));
  } catch (error) {
    console.error("❌ RAG Backfill failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

runBackfill();
