# 05 — Enrollments, Learning & Progress

## 1. Overview & Business Rules
- **Paywall Security Gate**: `POST /api/enrollments` computes the course's effective price. If `effectivePrice > 0`, it verifies a `completed` payment exists for `(student_id, course_id)` before creating the enrollment — otherwise returns **`402 PAYMENT_REQUIRED`**.
- **IDOR Protection**: `GET /api/enrollments/:id` verifies `enrollment.student_id === req.user.id` (or `role === "admin"`), returning `403 FORBIDDEN` to any other user.
- **Unique Enrollment Guard**: Compound unique index `{ student_id: 1, course_id: 1 }` prevents duplicate enrollments.
- **Embedded Progress Tracking**: `Enrollment.progress` stores `completedLessons`, `completedChapters`, `completedQuizzes`, `quizScores`, and `completionPercentage`.
- **Resilient Lesson Caching**: `GET /api/enrollments/:id/lessons/:lessonId` caches lesson content in Redis (`lesson:{id}:content`, 1h TTL) wrapped in fail-safe `try/catch` so Redis hiccups never break playback.
- **Async Welcome Email**: Enrollment confirmation emails are queued via Bull (`emailQueue`).

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/app/enrollments/page.js`, `frontend/app/enrollments/[enrollmentId]/page.js`, `frontend/hooks/enrollments/{useLearningPage,useEnrollmentData,useCourseProgress,useCourseNavigation,useLessonContent}.js`, `frontend/lib/apiCalls/enrollments/*` |
| **Backend Routes & Validators** | `backend/src/routes/courses/enrollment.routes.js`, `backend/src/validators/courses/enrollment.validator.js`, `backend/src/rate-limiters/playback.limiter.js` |
| **Backend Controllers & Services** | `backend/src/controllers/courses/enrollment.controller.js`, `backend/src/services/courses/enrollment.service.js`, `progress.service.js` |
| **Repositories & Models** | `backend/src/repositories/courses/enrollment.repository.js`, `backend/src/models/courses/enrollment.model.js` |

---

## 3. Diagrams

### Paywall Gate & Learning Playback Flow
![05-enrollments-learning-and-progress diagram 1](../diagrams/05-enrollments-learning-and-progress-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
sequenceDiagram
    actor Student
    participant FE as Learning UI
    participant API as Enrollments API
    participant DB as MongoDB
    participant Redis as Redis Cache

    Student->>FE: Click "Enroll Now"
    FE->>API: POST /api/enrollments { course_id }
    API->>DB: Fetch Course price & completed Payment
    alt Paid course & no completed payment
        API-->>FE: 402 PAYMENT_REQUIRED
    else Free course or paid verified
        API->>DB: Create Enrollment + Notification
        API-->>FE: 201 Created
    end

    Student->>FE: Open Lesson Player
    FE->>API: GET /api/enrollments/:id/lessons/:lessonId
    API->>DB: Verify ownership (IDOR check)
    API->>Redis: GET lesson:{lessonId}:content
    alt Cache Miss
        API->>DB: Load Lesson + Materials
        API->>Redis: SETEX 3600s
    end
    API-->>FE: 200 Lesson Payload
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#5-enrollments--progress-apienrollments):
- `GET /api/enrollments` | `POST /api/enrollments` | `GET /api/enrollments/:id` | `GET /api/enrollments/check/:courseId`
- `POST /api/enrollments/:id/complete-lesson` | `PUT /api/enrollments/:id/progress`
- `GET /api/enrollments/:id/lessons/:lessonId` | `GET /api/enrollments/:id/materials/:materialId/download`
