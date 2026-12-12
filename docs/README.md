# Mentora LMS — Full-Stack Documentation

Welcome to the official full-stack technical documentation for **Mentora**, an enterprise-grade Learning Management System built on **Next.js 16.5 (React 19, Tailwind CSS v4)**, **Node.js / Express 5**, **MongoDB 8.0 (Mongoose 9)**, **Redis 8**, **Bull**, **Socket.io**, **Stripe**, **Cloudinary HLS**, **Supabase Storage**, and **Google Gemini**.

---

## Documentation Map

### Architecture & Data Design
- **[System Architecture](architecture/SYSTEM_ARCHITECTURE.md)** — Full-stack topology, strict 4-tier backend layers, Redis/Bull workers, security posture, and future RAG readiness.
- **[MongoDB Database ERD & Index Budget](architecture/DATABASE_ERD.md)** — All 30 MongoDB collections, embedded subdocuments, foreign references, TTL policies, and compound indexes.

### Full-Stack Feature Guides (Backend + Frontend + Diagrams)
1. **[Auth & Security](features/01-auth-and-security.md)** — Registration, SHA-256 OTP verification, JWT + `token_version` revocation, brute-force lockout, rate limiting, and security audit trail.
2. **[Users, Profiles & Instructor Applications](features/02-users-profiles-and-instructor-applications.md)** — Embedded profiles, admin user management, soft-delete, last-admin guards, and ACID instructor approval workflow.
3. **[Categories & Course Discovery](features/03-categories-and-discovery.md)** — Category/SubCategory taxonomy, MongoDB text search + regex fallback, and Redis `SCAN` caching.
4. **[Courses & Curriculum Builder](features/04-courses-and-curriculum-builder.md)** — Course creation, chapters, lessons, materials, review lifecycle (`draft → pending_review → approved/rejected`), and RAG text hooks.
5. **[Enrollments, Learning & Progress](features/05-enrollments-learning-and-progress.md)** — Paywall enforcement (`402`), enrollment ownership, lesson caching, and completion progress tracking.
6. **[Quizzes & Certificates](features/06-quizzes-and-certificates.md)** — Quiz authoring, server-side grading, pass threshold, PDFKit + QR certificate generation, and verification.
7. **[Reviews & Ratings](features/07-reviews-and-ratings.md)** — Enrollment-gated student reviews, unique `(student_id, course_id)` index, and rating aggregation.
8. **[Payments, Stripe & Coupons](features/08-payments-stripe-and-coupons.md)** — Server-authoritative pricing, atomic coupon claims, Stripe PaymentIntents, raw-body webhook verification, and ACID fulfillment transactions.
9. **[Real-Time Chat & Notifications](features/09-realtime-chat-and-notifications.md)** — Socket.io JWT handshake auth, room authorization, XSS sanitization, cursor pagination, and live notification pushes.
10. **[Media Uploads, HLS & Storage](features/10-media-uploads-hls-and-storage.md)** — Direct-to-Cloudinary signed HLS video uploads, instructor-restricted Supabase Storage material uploads, and short-TTL signed URLs.
11. **[Reports, Moderation & Admin Panel](features/11-reports-moderation-and-admin-panel.md)** — Content reporting, admin audit middleware with secret redaction, `stats_daily` analytics rollups, and platform settings.
12. **[AI Assistant & Future RAG System](features/12-ai-assistant-and-future-rag.md)** — Authenticated Gemini chat/analyze/suggest pipeline (`aiSecurity`) and Phase 8 MongoDB Atlas Vector Search (`$vectorSearch`) RAG blueprint.

### API Reference & Testing
- **[Complete API Reference](api/API_REFERENCE.md)** — Every backend endpoint (~214 routes) with exact Frontend Request shapes, Backend Response shapes, auth requirements, and error codes.
- **[Postman Collection v2.1](api/mentora.postman_collection.json)** — Import-ready collection with pre-configured environment variables and automated token/ID capture scripts.

---

## Local Quickstart

```bash
# 1. Start MongoDB 8.0 (replica set rs0) & Redis 8
cd backend
docker-compose up -d

# 2. Run Backend API & Background Workers
npm install
npm start            # Express + Socket.io on http://localhost:3000
npm run start:workers # Bull workers (emails, logs, notifications)

# 3. Verify Backend Health & Tests
npm test
npm run check:nosql
npm run smoke:imports
npm run verify:indexes -- --strict

# 4. Run Frontend (Next.js 16.5 + React 19)
cd ../frontend
npm install
npm run dev          # http://localhost:3001 (or configured port)
```
