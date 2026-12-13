# Enrollments, Learning Player, Quizzes & Certificates

## How Enrollment Works
- **Free Courses**: Open the course details page (`/courses/[id]`) and click **Enroll Now** to unlock instant lifetime access.
- **Paid Courses**: Click **Enroll / Purchase** to complete payment securely via **Stripe Checkout**. Course access is granted automatically once Stripe verifies the payment webhook (processed idempotently so duplicate webhooks never double-enroll).
- You can also gift a course to another learner where supported.
- All enrolled courses appear in **My Learning (`/enrollments`)**.

## Learning Experience & Progress Tracking
- Open any enrolled course from `/enrollments` to launch the interactive **Learning Player (`/enrollments/[enrollmentId]`)**.
- Videos stream adaptively using **Cloudinary HLS** with playback speed controls, chapter navigation, and watch-time tracking.
- Downloadable course materials (PDFs, slides, starter files hosted on Supabase Storage) are available under each lesson's resources.
- Your progress (`completedLessons`, `completedChapters`, `completedQuizzes`, `completionPercentage`, and `totalWatchTime`) saves automatically so you can resume right where you left off.

## Quizzes & Assessments
- Chapters can include interactive **Quizzes** to test your understanding.
- Submit your answers directly inside the Learning Player to receive instant server-graded scores and feedback, recorded in your quiz history.

## Certificates & Public Verification
- Completing **100% of a course's lessons and quizzes** unlocks an official **Mentora Certificate of Completion**.
- Each certificate includes:
  - A downloadable **PDF** document stored securely.
  - A unique **Verification ID** and **QR Code**.
  - A public **Certificate Verification Showcase page (`/certificates/[certificateId]`)** where employers or peers can confirm authenticity immediately.
  - A one-click **Add to LinkedIn Profile** button to share your achievement.
