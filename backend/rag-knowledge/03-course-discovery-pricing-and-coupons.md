# Course Discovery, Previews, Pricing & Coupons

## Finding the Right Course
- Visit `/courses` to search all approved courses using full-text search across course titles, subtitles, and descriptions.
- Combine multiple filters: **Category**, **Skill Level** (`beginner`, `intermediate`, `advanced`), **Price** (`Free`, `Paid`, or custom Min/Max USD range), **Minimum Rating**, and **Language**.
- Sort results by Most Popular, Highest Rated, Newest First, Price (Low to High / High to Low), or Most Relevant.

## Free Preview Lessons
- Instructors can mark specific lessons as **Free Preview** (`is_preview: true`) and upload a course introduction video.
- Visitors and logged-in users can watch intro videos and preview lessons directly on any course details page (`/courses/[id]`) before enrolling.

## Course Pricing & Discounts
- Courses on Mentora are priced in **USD** (`Free` or one-time paid purchase).
- Instructors can configure percentage or fixed discounts with start and end dates on their courses.
- When a course has an active discount, the discounted price is calculated server-side and displayed on the catalog and course details pages.

## Applying Coupons at Checkout
- Mentora supports both **global promotional coupons** (featured in the top promo banner) and **course-specific coupons** created by instructors.
- Enter a valid coupon code during checkout to apply a percentage or fixed discount before paying.
- Each coupon validates its active status, expiration date, course eligibility, and usage limit atomically on the server.
- Mentora currently uses **one-time course enrollment/checkout** (free instant enrollment or Stripe Checkout per course). Monthly/yearly subscription plans and multi-course shopping carts are not currently offered.
