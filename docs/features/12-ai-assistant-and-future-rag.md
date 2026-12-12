# 12 — AI Assistant & Future RAG System (Phase 8 Blueprint)

## 1. Overview & Business Rules
- **Current AI Capabilities (`@google/genai`)**:
  - `POST /api/ai/chat` — Authenticated, rate-limited (`createResourceLimiter`) LMS study & platform assistant.
  - `GET /api/ai/examples` — Authenticated prompt suggestions.
  - `POST /api/ai/analyze` & `POST /api/ai/suggest` — Restricted to `authorize("instructor", "admin")` for course content analysis, quality scoring, and curriculum suggestions.
- **Prompt Security**: Inputs/outputs pass through `aiSecurity.service.js` and `express-validator` length caps (`message ≤ 4000`, `content ≤ 20000`).
- **Built-In Future RAG Compatibility (Zero Redesign Needed)**:
  - **Content Fields Ready**: `Course`, `Lesson`, and `LessonMaterial` schemas already store hidden `plain_text` (HTML-stripped via `stripHTML()`), `content_hash` (SHA-256 via `computeContentHash()`), and `transcript` (on `Lesson`).
  - **Domain Event Bus Ready**: `src/utils/ragEvents.util.js` exports `prepareRagFields()`, `emitContentChange()`, and `subscribeContentChange()` — currently a zero-overhead no-op until `RAG_INDEXING_ENABLED=true`.
  - **Enrollment-Aware ACL**: Every content entity links cleanly to `course_id` and `status: "approved"`, ensuring future vector retrieval can pre-filter by the student's `enrolled_course_ids` so paid course material can never leak to non-enrolled users.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/lib/apiCalls/ai/*`, AI chat & course-review components |
| **Backend Routes & Controllers** | `backend/src/routes/ai/ai.routes.js`, `backend/src/controllers/ai/ai.controller.js` |
| **Backend Services & Utils** | `backend/src/services/ai/gemini.service.js`, `backend/src/services/ai/aiSecurity.service.js`, `backend/src/utils/ragEvents.util.js`, `backend/src/utils/sanitize.util.js` |

---

## 3. Diagrams

### Current AI Request Pipeline
![12-ai-assistant-and-future-rag diagram 1](../diagrams/12-ai-assistant-and-future-rag-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
flowchart LR
    U["Authenticated User"] --> RL["createResourceLimiter + Validator"]
    RL --> SEC["aiSecurity.sanitizeInput()"]
    SEC --> GEM["Google Gemini (@google/genai)"]
    GEM --> OUT["aiSecurity.sanitizeOutput()"] --> RESP["200 JSON Response"]
```

</details>

### Future Phase 8 — MongoDB Atlas Vector Search RAG Architecture
![12-ai-assistant-and-future-rag diagram 2](../diagrams/12-ai-assistant-and-future-rag-2.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
sequenceDiagram
    participant C as Course/Lesson/Material Service
    participant EV as ragEvents (emitContentChange)
    participant W as BullMQ ragWorker
    participant VDB as MongoDB knowledge_chunks ($vectorSearch)
    actor Student
    participant AI as AI Tutor Endpoint

    Note over C,VDB: Asynchronous Ingestion Pipeline
    C->>EV: emitContentChange(upsert, contentHash)
    EV->>W: Enqueue chunk & embed job (skip if hash unchanged)
    W->>W: Chunk plain_text/transcript (500-800 tokens) + Gemini Embedding
    W->>VDB: Upsert chunks with { course_id, lesson_id, embedding[], status }

    Note over Student,AI: Permission-Aware Grounded Retrieval
    Student->>AI: Ask question about enrolled course
    AI->>AI: Load student's enrolled_course_ids + embed question
    AI->>VDB: $vectorSearch (pre-filter: course_id IN enrolled_course_ids)
    VDB-->>AI: Top-K relevant chunks with lesson citations
    AI-->>Student: Grounded answer + clickable [Lesson / Timestamp] links
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#12-ai-assistant-apiai):
- `POST /api/ai/chat` | `GET /api/ai/examples` | `POST /api/ai/analyze` | `POST /api/ai/suggest`
