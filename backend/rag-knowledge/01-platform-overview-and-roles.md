# Mentora Platform Overview & User Roles

## What is Mentora?
Mentora is an online Learning Management System (LMS) where learners discover practical video courses taught by working practitioners, track lesson and quiz progress, earn verifiable PDF certificates with QR verification, and communicate with instructors in real time.

## Platform Navigation & Key Pages
- **Home (`/`)**: Discover featured courses, browse popular topics, explore curated skill paths, or search the catalog.
- **Course Catalog (`/courses`)**: Filter approved courses by category, difficulty level (`beginner`, `intermediate`, `advanced`), price (`Free` or `Paid` + min/max price range), minimum rating, language, and sort order (`Most Popular`, `Highest Rated`, `Newest`, `Price Low/High`).
- **My Learning (`/enrollments`)**: Access all enrolled courses, view completion percentages, and resume lessons.
- **Account Profile (`/profile`)**: Update display name, bio, headline, avatar, social links, and password.
- **Messages (`/chats`)**: Real-time course group chat rooms and private 1-on-1 conversations with instructors.
- **Notifications (`/notifications`)**: View real-time updates for enrollments, messages, course reviews, and platform announcements.
- **Help Center (`/help`)**: Search guides, FAQs, and contact support.
- **About Mentora (`/about`)**: Learn about Mentora's mission and platform capabilities.

## User Roles on Mentora
- **Visitor (Guest)**: Can browse the public course catalog, view course details, watch free preview lessons, read reviews, verify public certificates (`/certificates/[certificateId]`), and ask the Mentora AI Advisor for course recommendations or platform help.
- **Student**: Everything a Visitor can do, plus enrolling in free or paid courses, accessing full HLS video lessons and downloadable materials, taking chapter quizzes, earning verifiable PDF certificates, rating/reviewing courses, participating in course chats, and applying to become an instructor at `/become-instructor`.
- **Instructor**: Can create and edit courses in the Instructor Studio (`/dashboard/instructor`), organize chapters, upload video lessons (Cloudinary HLS) and downloadable materials (Supabase Storage), create chapter quizzes, configure course discounts and coupons, view student analytics and earnings, and chat with enrolled students.
- **Admin**: Manages platform governance in `/dashboard/admin` — reviewing and approving/rejecting submitted courses and instructor applications, managing categories, global coupons, users, reports/moderation, platform analytics, notifications, settings, and the AI Knowledge Base.
