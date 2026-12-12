# Mentora MongoDB 8.0 Database ERD & Index Budget

Mentora uses **32 Mongoose models** (30 in `models/index.js` + standalone `PaymentEvent` & `StatsDaily`) on **MongoDB 8.0 (Replica Set `rs0`)** with UUID v4 string `_id`s (serialized via virtual `id`), `{ timestamps: true }`, and **81 verified indexes (0 duplicates)**.

> **Interactive Full-Schema Draw.io ERD (White Background, All 32 Collections & 365+ Fields):**  
> Open [`mentora_full_db_erd.drawio`](./mentora_full_db_erd.drawio) directly in VS Code (`hediet.vscode-drawio`) or [app.diagrams.net](https://app.diagrams.net).

---

## 1. Entity-Relationship Diagram

![database_erd diagram 1](../diagrams/database_erd-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
erDiagram
    User ||--o{ Course : "instructs (instructor_id)"
    User ||--o{ Enrollment : "enrolls (student_id)"
    User ||--o{ Payment : "pays (user_id)"
    User ||--o{ Ratings : "writes (student_id)"
    User ||--o{ Certificate : "earns (student_id)"
    User ||--o{ Notification : "receives (user_id)"
    User ||--o{ InstructorApplication : "submits (user_id)"
    User ||--o{ ChatParticipant : "joins (user_id)"
    User ||--o{ ChatMessage : "sends (sender_id)"
    User ||--o{ Report : "files (reporter_id)"

    Category ||--o{ SubCategory : "contains (category_id)"
    Course ||--o{ Chapter : "has (course_id)"
    Chapter ||--o{ Lesson : "contains (chapter_id)"
    Chapter ||--o{ Quiz : "contains (chapter_id)"
    Lesson ||--o{ LessonMaterial : "attaches (lesson_id)"
    Quiz ||--o{ QuizResult : "graded_in (quiz_id)"

    Course ||--o{ Enrollment : "enrolled_by (course_id)"
    Course ||--o{ Payment : "purchased_via (course_id)"
    Course ||--o{ Ratings : "rated_by (course_id)"
    Course ||--o{ Certificate : "issues (course_id)"
    Course ||--o{ Coupon : "discounted_by (course_id)"
    Course ||--o| ChatRoom : "group_chat (course_id)"
    Course ||--o{ FeaturedCourse : "featured_in (course_id)"

    Campaign ||--o{ FeaturedCourse : "promotes (campaign_id)"
    Payment ||--o{ PaymentEvent : "idempotent_webhook (payment_id)"
    ChatRoom ||--o{ ChatParticipant : "has_members (room_id)"
    ChatRoom ||--o{ ChatMessage : "contains (room_id)"
```

</details>

---

## 2. Embedded vs. Referenced Design

| Entity | Embedded Subdocuments | Referenced Collections |
|---|---|---|
| **`User`** (`users`) | `profile` (`bio`, `avatar_url`, `headline`, `social_links`), `security` (`failed_logins`, `locked_until`) | `InstructorApplication`, `Course`, `Enrollment`, `Payment`, `Notification` |
| **`Course`** (`courses`) | `learning_objectives: [String]`, `requirements: [String]`, `ai_analysis`, RAG `plain_text` + `content_hash` | `User` (`instructor_id`, `reviewed_by`), `Chapter`, `Enrollment`, `Ratings` |
| **`Enrollment`** (`enrollments`) | `progress` (`completedLessons`, `completedChapters`, `completedQuizzes`, `quizScores`, `completionPercentage`) | `User` (`student_id`), `Course` (`course_id`) |
| **`Quiz`** (`quizzes`) | `questions[]` (embedded question objects & answer keys) | `Chapter` (`chapter_id`), `QuizResult` |

---

## 3. Critical Indexes & TTL Policies

| Collection | Key Indexes | Purpose |
|---|---|---|
| `users` | `email` (unique) | Fast login & duplicate prevention |
| `tokens` | `expires_at` (**TTL `expireAfterSeconds: 0`**) | Auto-expire 24h verify & 30m reset SHA-256 OTPs |
| `instructor_applications` | `{ user_id: 1 }` (**partial unique** `status: "pending"`), `{ user_id: 1, status: 1 }` | Prevents concurrent duplicate pending applications |
| `courses` | Text index (`title: 10, subtitle: 5, description: 1`), `{ instructor_id: 1, createdAt: -1 }`, `{ category: 1, price: 1, status: 1 }` | Weighted full-text search & catalog filtering |
| `lessons` | `{ chapter_id: 1, order_number: 1 }` | Ordered curriculum syllabus reads |
| `lesson_materials` | `{ lesson_id: 1, order_number: 1 }` | Ordered attachment reads |
| `enrollments` | `{ student_id: 1, course_id: 1 }` (**unique**), `{ course_id: 1, student_id: 1 }` | Prevents duplicate enrollment; fast student & course lookups |
| `ratings` | `{ student_id: 1, course_id: 1 }` (**unique**) | One review per student per course |
| `certificates` | `{ student_id: 1, course_id: 1 }` (**unique**) | One certificate per student per course |
| `payment_events` | `{ provider_event_id: 1 }` (**unique**) | Strict Stripe/PayPal webhook idempotency |
| `coupons` | `{ code: 1 }` (**unique**) | Fast coupon lookup & atomic `claimUsage` |
| `chat_participants` | `{ room_id: 1, user_id: 1 }` (**unique**) | Room membership authorization & `last_read_at` |
| `chat_messages` | `{ room_id: 1, createdAt: -1 }` | Fast cursor-paginated chat history |
| `notifications` | `{ user_id: 1, is_read: 1, createdAt: -1 }` | ESR index for unread counts & notification feed |
| `audit_logs` | `createdAt` (**TTL 365 days**), `{ category: 1, createdAt: -1 }` | Unified admin/security/enrollment audit retention |
| `error_logs` | `createdAt` (**TTL 90 days**) | Bounded server error retention |
| `stats_daily` | `_id` (`YYYY-MM-DD`), `date` | Sub-20ms pre-aggregated daily analytics range reads |
