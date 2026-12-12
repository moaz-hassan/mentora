# 07 — Reviews & Ratings

## 1. Overview & Business Rules
- **Enrollment-Gated Reviews**: Only students actively enrolled in a course may submit a rating (`1`–`5` stars) and written review.
- **One Review Per Course**: Enforced at the MongoDB level via a compound unique index `{ student_id: 1, course_id: 1 }` on `ratings`.
- **Ownership Enforcement**: Students can edit or delete only their own review; admins can moderate/remove abusive reviews.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/components/pages/courses/ReviewCard.jsx`, `frontend/lib/apiCalls/reviews/*`, `frontend/lib/apiCalls/ratings/*` |
| **Backend Routes & Validators** | `backend/src/routes/courses/review.routes.js`, `backend/src/validators/courses/review.validator.js` |
| **Backend Controllers & Services** | `backend/src/controllers/courses/review.controller.js`, `backend/src/services/courses/review.service.js` |
| **Repositories & Models** | `backend/src/repositories/courses/rating.repository.js`, `backend/src/models/courses/Ratings.model.js` |

---

## 3. Diagrams

### Review Submission & Aggregation Flow
![07-reviews-and-ratings diagram 1](../diagrams/07-reviews-and-ratings-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
flowchart LR
    S["Enrolled Student"] -->|"POST /api/reviews"| VAL["Validator (rating 1..5)"]
    VAL --> ENR{"Enrolled in Course?"}
    ENR -->|"No"| E403["403 Forbidden"]
    ENR -->|"Yes"| UNIQ{"Unique (student_id, course_id)"}
    UNIQ -->|"Duplicate"| E409["409 Conflict"]
    UNIQ -->|"New"| SAVE["Insert Rating Document"] --> AGG["Compute Course Avg Rating & Count"]
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#7-reviews--ratings-apireviews):
- `GET /api/reviews/course/:courseId` | `POST /api/reviews` | `PUT /api/reviews/:id` | `DELETE /api/reviews/:id`
