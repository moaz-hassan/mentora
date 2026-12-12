# 06 — Quizzes & Certificates

## 1. Overview & Business Rules
- **Server-Side Grading**: `Quiz` embeds `questions[]` with correct answers stored on the server. When a student submits answers, `quiz.service.js` scores them server-side against `QUIZ_PASS_THRESHOLD` (default `70%`), persists a `QuizResult`, and updates `Enrollment.progress.completedQuizzes` + `quizScores`.
- **Verifiable PDF Certificates**: Upon 100% course completion, `certificate.service.js` generates a custom PDF certificate via `pdfkit` with an embedded verification QR code (`qrcode`), uploads it to Supabase Storage (`CERTIFICATES_BUCKET`), and stores a unique `(student_id, course_id)` `Certificate` document with a public verification endpoint.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/app/certificates/[certificateId]/page.js`, `frontend/components/pages/enrollments/*`, `frontend/lib/apiCalls/quizzes/*`, `frontend/lib/apiCalls/certificates/*` |
| **Backend Routes & Validators** | `backend/src/routes/courses/quiz.routes.js`, `backend/src/routes/users/certificate.routes.js`, `backend/src/validators/courses/{quiz,certificate}.validator.js` |
| **Backend Controllers & Services** | `backend/src/controllers/courses/quiz.controller.js`, `backend/src/controllers/users/certificate.controller.js`, `backend/src/services/courses/{quiz,certificate}.service.js` |
| **Repositories, Models & Utils** | `backend/src/repositories/courses/{quiz,certificate}.repository.js`, `backend/src/models/courses/{quiz,quizResult,certificate}.model.js`, `backend/src/utils/pdfGenerator.util.js` |

---

## 3. Diagrams

### Quiz Grading & Certificate Issuance Flow
![06-quizzes-and-certificates diagram 1](../diagrams/06-quizzes-and-certificates-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
sequenceDiagram
    actor Student
    participant FE as Course Player
    participant API as Quiz & Certificate API
    participant DB as MongoDB
    participant PDF as PDFKit + QRCode
    participant SUPA as Supabase Storage

    Student->>FE: Submit Quiz Answers
    FE->>API: POST /api/quizzes/:id/submit { answers }
    API->>DB: Load Quiz answer key & grade server-side
    API->>DB: Save QuizResult + Update Enrollment.progress
    API-->>FE: 200 { score, passed, completionPercentage }

    alt completionPercentage == 100%
        Student->>FE: Request Certificate
        FE->>API: POST /api/certificates/generate { course_id }
        API->>DB: Verify 100% completion & no existing cert
        API->>PDF: Render PDF + Verification QR Code
        API->>SUPA: Upload PDF to certificates bucket
        API->>DB: Create Certificate record
        API-->>FE: 201 { certificate, downloadUrl }
    end
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#6-quizzes--certificates):
- Quizzes: `POST /api/quizzes`, `GET /api/quizzes/:id`, `PUT /api/quizzes/:id`, `DELETE /api/quizzes/:id`, `POST /api/quizzes/:id/submit`, `GET /api/quizzes/:id/results`
- Certificates: `POST /api/certificates/generate`, `GET /api/certificates/my-certificates`, `GET /api/certificates/:id`, `GET /api/certificates/verify/:certificateCode`
