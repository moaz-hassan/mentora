import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ragRepository from "../../repositories/rag/rag.repository.js";
import qdrantService, { deterministicUuid } from "./qdrant.service.js";
import embeddingService from "./embedding.service.js";
import { chunkMarkdown } from "./chunker.service.js";
import { extractMaterialText } from "./materialExtractor.service.js";
import whisperService, { buildAudioUrlForLesson } from "./whisper.service.js";
import { stripHTML, computeContentHash } from "../../utils/sanitize.util.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = path.resolve(__dirname, "../../../rag-knowledge");

function formatCourseDocument(course) {
  const instructorName = course.Instructor
    ? `${course.Instructor.first_name || ""} ${course.Instructor.last_name || ""}`.trim()
    : "Mentora Instructor";

  const priceNum = Number(course.price) || 0;
  let effectivePrice = priceNum;
  if (course.have_discount && course.discount_value) {
    if (course.discount_type === "percentage") {
      effectivePrice = Math.max(0, priceNum * (1 - Number(course.discount_value) / 100));
    } else if (course.discount_type === "fixed") {
      effectivePrice = Math.max(0, priceNum - Number(course.discount_value));
    }
  }

  const priceLine =
    priceNum <= 0
      ? "Free"
      : effectivePrice < priceNum
        ? `$${effectivePrice.toFixed(2)} USD (discounted from $${priceNum.toFixed(2)} USD)`
        : `$${priceNum.toFixed(2)} USD`;

  const objectives = (course.learning_objectives || []).length
    ? `## Learning Objectives\n${course.learning_objectives.map((o) => `- ${o}`).join("\n")}`
    : "";

  const requirements = (course.requirements || []).length
    ? `## Requirements\n${course.requirements.map((r) => `- ${r}`).join("\n")}`
    : "";

  const syllabusLines = (course.chapters || []).map((ch, idx) => {
    const lessonTitles = (ch.lessons || [])
      .map((l) => `  - ${l.title}${l.is_preview ? " (Free Preview)" : ""}`)
      .join("\n");
    return `### Chapter ${idx + 1}: ${ch.title}\n${lessonTitles}`;
  });
  const syllabus = syllabusLines.length ? `## Syllabus\n${syllabusLines.join("\n")}` : "";

  const descriptionPlain = stripHTML(course.description || "");

  const markdown = [
    `# Course: ${course.title}`,
    course.subtitle ? `Subtitle: ${course.subtitle}` : "",
    `Category: ${course.categoryName} | Level: ${course.level || "beginner"} | Language: ${course.language || "English"}`,
    `Instructor: ${instructorName} | Price: ${priceLine}`,
    `Rating: ${Number(course.average_rating || 0).toFixed(1)}/5 (${course.review_count || 0} reviews) | Students Enrolled: ${course.enrollment_count || 0}`,
    `URL: /courses/${course.id}`,
    `## Description\n${descriptionPlain}`,
    objectives,
    requirements,
    syllabus,
  ]
    .filter(Boolean)
    .join("\n\n");

  return { markdown, effectivePrice, instructorName };
}

class RagIngestionService {
  /**
   * Index or re-index a single approved course.
   * If the course is NOT approved (draft/pending/rejected) or deleted, remove its vectors from Qdrant!
   */
  async syncCourse(courseId) {
    const courses = await ragRepository.findApprovedCoursesForIndexing(courseId);
    if (!courses.length) {
      await qdrantService.deleteByCourseId(courseId);
      return { action: "deleted", courseId, chunks: 0 };
    }

    const course = courses[0];
    const { markdown, effectivePrice } = formatCourseDocument(course);
    const chunks = chunkMarkdown(markdown, { maxChars: 1400, overlapChars: 160 });

    // Remove stale chunks first so shrunk courses don't leave ghost chunks
    await qdrantService.deleteBySource("course_catalog", course.id);

    const vectors = await embeddingService.embedBatch(chunks, "RETRIEVAL_DOCUMENT");
    const points = chunks.map((text, idx) => ({
      id: deterministicUuid(`course_catalog:${course.id}:${idx}`),
      vector: vectors[idx],
      payload: {
        visibility: "public",
        source_type: "course_catalog",
        source_id: course.id,
        course_id: course.id,
        title: course.title,
        category: course.categoryName,
        level: course.level || "beginner",
        price: Number(effectivePrice.toFixed(2)),
        rating: Number(course.average_rating || 0),
        chunk_index: idx,
        text,
      },
    }));

    await qdrantService.upsertPoints(points);
    return { action: "upserted", courseId: course.id, chunks: points.length };
  }

  /**
   * Phase 2: Index private enrolled-only course content (lesson text, video transcripts,
   * and extracted PDF/DOCX/TXT materials) with `visibility: "enrolled"`.
   * Public Advisor can NEVER read these chunks!
   */
  async indexCoursePrivateContent(courseId) {
    const bundle = await ragRepository.findCoursePrivateContent(courseId);
    if (!bundle || !bundle.lessons.length) {
      return { courseId, lessonChunks: 0, materialChunks: 0 };
    }

    let lessonChunks = 0;
    let materialChunks = 0;

    for (const lesson of bundle.lessons) {
      const lessonId = lesson.id || lesson._id;

      // 1. Lesson text + video transcript
      const bodyParts = [];
      if (lesson.content) {
        const cleanBody = stripHTML(lesson.content);
        if (cleanBody) bodyParts.push(`## Lesson Notes\n${cleanBody}`);
      }
      if (lesson.transcript) {
        bodyParts.push(`## Video Transcript\n${lesson.transcript}`);
      }

      if (bodyParts.length > 0) {
        const markdown = `# ${lesson.chapter_title} — ${lesson.title}\n\n${bodyParts.join("\n\n")}`;
        const chunks = chunkMarkdown(markdown, { maxChars: 1300, overlapChars: 180 });
        await qdrantService.deleteBySource("lesson_content", lessonId);
        const vectors = await embeddingService.embedBatch(chunks, "RETRIEVAL_DOCUMENT");

        const points = chunks.map((text, idx) => ({
          id: deterministicUuid(`lesson_content:${lessonId}:${idx}`),
          vector: vectors[idx],
          payload: {
            visibility: "enrolled",
            source_type: lesson.transcript ? "lesson_transcript" : "lesson_content",
            source_id: lessonId,
            course_id: courseId,
            chapter_id: lesson.chapter_id,
            chapter_title: lesson.chapter_title,
            lesson_id: lessonId,
            lesson_title: lesson.title,
            title: `${lesson.chapter_title}: ${lesson.title}`,
            chunk_index: idx,
            text,
          },
        }));

        await qdrantService.upsertPoints(points);
        lessonChunks += points.length;
      }

      // 2. Lesson Materials (PDF / DOCX / TXT / VTT)
      for (const mat of lesson.materials || []) {
        const matId = mat.id || mat._id;
        let text = mat.plain_text || "";

        if (!text && mat.url) {
          try {
            text = await extractMaterialText({
              url: mat.url,
              fileType: mat.file_type || "",
              filename: mat.filename || "",
            });
            if (text) {
              await ragRepository.updateMaterialExtractedText(matId, {
                plain_text: text.slice(0, 120000),
                content_hash: computeContentHash(text),
              });
            }
          } catch (err) {
            console.warn(`Skipping material extraction for ${mat.filename}:`, err.message);
          }
        }

        if (!text) continue;

        const matMarkdown = `# Material: ${mat.filename} (${lesson.chapter_title} — ${lesson.title})\n\n${text}`;
        const chunks = chunkMarkdown(matMarkdown, { maxChars: 1300, overlapChars: 180 });
        await qdrantService.deleteBySource("lesson_material", matId);
        const vectors = await embeddingService.embedBatch(chunks, "RETRIEVAL_DOCUMENT");

        const points = chunks.map((chunkText, idx) => ({
          id: deterministicUuid(`lesson_material:${matId}:${idx}`),
          vector: vectors[idx],
          payload: {
            visibility: "enrolled",
            source_type: "lesson_material",
            source_id: matId,
            course_id: courseId,
            chapter_id: lesson.chapter_id,
            chapter_title: lesson.chapter_title,
            lesson_id: lessonId,
            lesson_title: lesson.title,
            material_name: mat.filename,
            title: `${mat.filename} (${lesson.title})`,
            chunk_index: idx,
            text: chunkText,
          },
        }));

        await qdrantService.upsertPoints(points);
        materialChunks += points.length;
      }
    }

    return { courseId, lessonChunks, materialChunks };
  }

  /**
   * Phase 2: Transcribe a lesson's video using the free local Docker `faster-whisper`
   * microservice, save `Lesson.transcript` in MongoDB, and index it into Qdrant.
   */
  async transcribeAndIndexLesson(lessonId, language = null) {
    const info = await ragRepository.findLessonWithCourseById(lessonId);
    if (!info || !info.lesson) {
      const err = new Error("Lesson not found");
      err.statusCode = 404;
      throw err;
    }

    const audioUrl = buildAudioUrlForLesson(info.lesson);
    if (!audioUrl) {
      const err = new Error("Lesson does not have a video URL to transcribe");
      err.statusCode = 400;
      throw err;
    }

    const result = await whisperService.transcribeAudioUrl(audioUrl, language);
    const transcript = String(result?.text || "").trim();
    if (!transcript) {
      throw new Error("Whisper returned an empty transcript");
    }

    const plainText = `${stripHTML(info.lesson.content || "")}\n${transcript}`.trim();
    await ragRepository.updateLessonTranscript(lessonId, {
      transcript,
      plain_text: plainText,
      content_hash: computeContentHash(plainText),
    });

    let indexed = { lessonChunks: 0, materialChunks: 0 };
    if (info.course?._id) {
      indexed = await this.indexCoursePrivateContent(info.course._id);
    }

    return {
      lessonId,
      language: result.language,
      duration: result.duration,
      transcriptLength: transcript.length,
      indexed,
    };
  }

  async deleteCourseVectors(courseId) {
    await qdrantService.deleteByCourseId(courseId);
    return { action: "deleted", courseId };
  }

  /**
   * Index a single Admin/Custom RagKnowledgeItem from MongoDB.
   */
  async indexKnowledgeItem(item) {
    if (!item || !item.is_active) {
      if (item?.id || item?._id) {
        await qdrantService.deleteBySource("knowledge_item", item.id || item._id);
      }
      return { action: "deleted", chunks: 0 };
    }

    const itemId = item.id || item._id;
    const markdown = `# ${item.title}\nCategory: ${item.category || "general"}\n\n${item.content}`;
    const chunks = chunkMarkdown(markdown, { maxChars: 1200, overlapChars: 140 });

    await qdrantService.deleteBySource("knowledge_item", itemId);
    const vectors = await embeddingService.embedBatch(chunks, "RETRIEVAL_DOCUMENT");

    const points = chunks.map((text, idx) => ({
      id: deterministicUuid(`knowledge_item:${itemId}:${idx}`),
      vector: vectors[idx],
      payload: {
        visibility: item.visibility || "public",
        source_type: "knowledge_item",
        source_id: itemId,
        course_id: item.course_id || null,
        title: item.title,
        category: item.category || "general",
        chunk_index: idx,
        text,
      },
    }));

    await qdrantService.upsertPoints(points);
    await ragRepository.updateKnowledgeItemById(itemId, {
      content_hash: computeContentHash(markdown),
      last_indexed_at: new Date(),
    });

    return { action: "upserted", itemId, chunks: points.length };
  }

  async deleteKnowledgeItemVectors(itemId) {
    await qdrantService.deleteBySource("knowledge_item", itemId);
    return { action: "deleted", itemId };
  }

  /**
   * Index all static Mentora platform knowledge Markdown files in `backend/rag-knowledge/*.md`.
   */
  async indexStaticPlatformDocs() {
    if (!fs.existsSync(KNOWLEDGE_DIR)) {
      return { files: 0, chunks: 0 };
    }

    const files = fs
      .readdirSync(KNOWLEDGE_DIR)
      .filter((f) => f.endsWith(".md"))
      .sort();

    let totalChunks = 0;

    for (const file of files) {
      const content = fs.readFileSync(path.join(KNOWLEDGE_DIR, file), "utf8");
      const titleMatch = content.match(/^#\s+(.+)$/m);
      const docTitle = titleMatch ? titleMatch[1].trim() : file.replace(/\.md$/, "");
      const chunks = chunkMarkdown(content, { maxChars: 1200, overlapChars: 140 });

      await qdrantService.deleteBySource("platform_doc", file);
      const vectors = await embeddingService.embedBatch(chunks, "RETRIEVAL_DOCUMENT");

      const points = chunks.map((text, idx) => ({
        id: deterministicUuid(`platform_doc:${file}:${idx}`),
        vector: vectors[idx],
        payload: {
          visibility: "public",
          source_type: "platform_doc",
          source_id: file,
          course_id: null,
          title: docTitle,
          category: "platform_docs",
          chunk_index: idx,
          text,
        },
      }));

      await qdrantService.upsertPoints(points);
      totalChunks += points.length;
    }

    return { files: files.length, chunks: totalChunks };
  }

  /**
   * Full backfill: platform docs + all approved courses + all active Admin knowledge items.
   */
  async fullReindex() {
    await qdrantService.ensureCollection();

    const docsResult = await this.indexStaticPlatformDocs();
    const courses = await ragRepository.findApprovedCoursesForIndexing();

    let courseChunks = 0;
    let privateChunks = 0;
    for (const c of courses) {
      const res = await this.syncCourse(c.id);
      courseChunks += res.chunks;
      const priv = await this.indexCoursePrivateContent(c.id);
      privateChunks += priv.lessonChunks + priv.materialChunks;
    }

    const customItems = await ragRepository.findKnowledgeItems(
      { is_active: true },
      { limit: 500 }
    );
    let customChunks = 0;
    for (const item of customItems) {
      const res = await this.indexKnowledgeItem(item);
      customChunks += res.chunks;
    }

    return {
      platformDocs: docsResult,
      coursesIndexed: courses.length,
      courseChunks,
      privateChunks,
      customItemsIndexed: customItems.length,
      customChunks,
      totalChunks: docsResult.chunks + courseChunks + privateChunks + customChunks,
    };
  }
}

export default new RagIngestionService();
