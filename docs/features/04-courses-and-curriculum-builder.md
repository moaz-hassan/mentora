# 04 — Courses & Curriculum Builder

## 1. Overview & Business Rules
- **Hierarchical Curriculum**: `Course` → `Chapter` (ordered) → `Lesson` (`video` with Cloudinary HLS or `text` sanitized via `sanitize-html`) → `LessonMaterial` (Supabase Storage attachments, reordered atomically via `bulkWrite`).
- **Editorial Review Workflow**: New courses start as `draft`. Instructors submit for review (`pending_review`), and admins either `approve` (publicly visible) or `reject` (with `rejection_reason` + queued revision email).
- **RAG-Ready Metadata**: `Course`, `Lesson`, and `LessonMaterial` schemas include hidden `plain_text`, `content_hash`, and `transcript` fields powered by `prepareRagFields()` & `emitContentChange()` for future Phase 8 vector indexing.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/app/courses/[id]/page.js`, `frontend/app/(dashboard)/dashboard/instructor/create-course/page.js`, `frontend/app/(dashboard)/dashboard/instructor/courses/[id]/edit/page.js`, `frontend/hooks/course/useCreateCourse.js`, `useEditCourse.js`, `frontend/store/courseStore.js`, `frontend/lib/apiCalls/{courses,chapters,lessons}/*` |
| **Backend Routes & Validators** | `backend/src/routes/courses/{course,chapter,lesson,lessonMaterial}.routes.js`, `backend/src/routes/instructor/courses.routes.js`, `backend/src/routes/admin/courses.routes.js`, `backend/src/validators/courses/*` |
| **Backend Controllers & Services** | `backend/src/controllers/courses/*`, `backend/src/services/courses/{course,chapter,lesson,lessonMaterial}.service.js` |
| **Repositories & Models** | `backend/src/repositories/courses/{course,chapter,lesson,lessonMaterial}.repository.js`, `backend/src/models/courses/{course,chapter,lesson,lessonMaterial}.model.js` |

---

## 3. Diagrams

### Course Editorial Review Lifecycle
![04-courses-and-curriculum-builder diagram 1](../diagrams/04-courses-and-curriculum-builder-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
stateDiagram-v2
    [*] --> draft : Instructor creates course
    draft --> pending_review : Instructor submits for review
    pending_review --> approved : Admin approves (live in catalog)
    pending_review --> rejected : Admin rejects (queued revision email)
    rejected --> pending_review : Instructor edits & resubmits
```

</details>

### Curriculum Hierarchy & Data Ownership
![04-courses-and-curriculum-builder diagram 2](../diagrams/04-courses-and-curriculum-builder-2.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
flowchart TD
    C["Course (title, price, status, plain_text, content_hash)"] --> CH1["Chapter 1 (order_number: 1)"]
    C --> CH2["Chapter 2 (order_number: 2)"]
    CH1 --> L1["Lesson 1 (video / HLS / transcript)"]
    CH1 --> L2["Lesson 2 (text / sanitize-html / plain_text)"]
    CH1 --> Q1["Quiz 1 (embedded questions[])"]
    L1 --> M1["LessonMaterial (PDF/ZIP on Supabase Storage)"]
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#4-courses-chapters-lessons--materials):
- Courses: `GET/POST /api/courses`, `GET/PUT/DELETE /api/courses/:id`, `POST /api/courses/:id/submit`
- Chapters: `POST /api/chapters`, `PUT /api/chapters/:id`, `DELETE /api/chapters/:id`
- Lessons: `GET/POST /api/lessons`, `GET/PUT/DELETE /api/lessons/:id`
- Materials: `GET /api/lessons/:lessonId/materials`, `POST /api/lessons/:lessonId/materials`, `PUT /api/materials/:id`, `DELETE /api/materials/:id`, `PUT /api/lessons/:lessonId/materials/reorder`
