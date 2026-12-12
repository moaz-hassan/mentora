"use client";

import Link from "next/link";
import { Star, Clock, Users, ArrowRight } from "lucide-react";

/**
 * Mentora Course Card — aligned to Figma 01 Design System:
 * Solid surface card · rounded-[20px] · p-[18px] · gap-[18px] · 1px hairline border
 * Media slot rounded-[12px] h-[164px] · Eyebrow accent · 21px semibold title · "View course →"
 */
export default function CourseCard({ course }) {
  const getDiscountedPrice = () => {
    if (!course.have_discount) return null;
    if (course.discount_type === "percentage") {
      return course.price * (1 - course.discount_value / 100);
    }
    return course.price - course.discount_value;
  };

  const discountedPrice = getDiscountedPrice();
  const discountPercentage =
    course.have_discount && course.discount_type === "percentage"
      ? course.discount_value
      : course.have_discount && course.price > 0
      ? Math.round((course.discount_value / course.price) * 100)
      : 0;

  const categoryLabel = course.category
    ? String(course.category).split("/").pop()
    : course.badge || "Course";

  const instructorName =
    typeof course.instructor === "string"
      ? course.instructor
      : course.instructor?.name ||
        (course.Instructor
          ? `${course.Instructor.first_name || ""} ${course.Instructor.last_name || ""}`.trim()
          : "");

  const ratingValue =
    typeof course.rating === "number"
      ? course.rating
      : typeof course.average_rating === "number"
      ? course.average_rating
      : null;

  const studentCount =
    course.students ?? course.enrollment_count ?? 0;

  return (
    <Link
      href={`/courses/${course.id}`}
      className="group flex h-full flex-col gap-[18px] rounded-[20px] border border-border bg-surface p-[18px] transition-all duration-200 hover:border-brand/50 hover:shadow-[0_12px_32px_rgba(20,45,48,0.08)] dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
    >
      {/* Media slot — rounded-[12px] h-[164px] */}
      <div className="relative h-[164px] w-full overflow-hidden rounded-[12px] bg-brand-tint">
        {course.thumbnail_url ? (
          <img
            src={course.thumbnail_url}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center px-4 text-center">
            <span className="text-[28px] font-semibold tracking-tight text-brand line-clamp-2">
              {course.title}
            </span>
          </div>
        )}

        {course.have_discount && discountPercentage > 0 && (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-brand-danger px-2.5 py-1 text-[11px] font-semibold text-white dark:text-[#102B2C]">
            -{discountPercentage}%
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col">
        {/* Eyebrow + Level */}
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand truncate">
            {categoryLabel}
          </span>
          {course.level && (
            <span className="text-[12px] font-medium capitalize text-ink-muted shrink-0">
              {course.level}
            </span>
          )}
        </div>

        {/* Title (21px semibold) */}
        <h3 className="mb-1.5 text-[20px] font-semibold leading-[1.28] text-ink line-clamp-2 transition-colors group-hover:text-brand">
          {course.title}
        </h3>

        {/* Subtitle or Instructor */}
        <p className="mb-3 text-[14px] leading-[1.55] text-ink-muted line-clamp-2">
          {course.subtitle || instructorName || "Structured lessons & hands-on practice"}
        </p>

        {/* Metadata row */}
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-ink-muted">
          {instructorName && course.subtitle && (
            <span className="truncate max-w-[140px] font-medium text-ink">
              {instructorName}
            </span>
          )}
          {(course.duration || course.intro_video_duration) ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5 text-brand" />
              {formatDuration(course.duration || course.intro_video_duration)}
            </span>
          ) : null}
          {ratingValue !== null && ratingValue > 0 && (
            <span className="inline-flex items-center gap-1 font-medium text-ink">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {ratingValue.toFixed(1)}
            </span>
          )}
          {studentCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Users className="size-3.5" />
              {studentCount.toLocaleString()}
            </span>
          )}
        </div>

        {/* Footer: Price + View course CTA */}
        <div className="mt-auto flex items-center justify-between border-t border-border pt-3.5">
          <div className="flex items-baseline gap-2">
            {Number(course.price || 0) === 0 ? (
              <span className="text-[16px] font-semibold text-brand-success">Free</span>
            ) : (
              <>
                <span className="text-[16px] font-semibold text-ink">
                  ${discountedPrice !== null ? discountedPrice.toFixed(2) : Number(course.price).toFixed(2)}
                </span>
                {discountedPrice !== null && (
                  <span className="text-[12px] text-ink-muted line-through">
                    ${Number(course.price).toFixed(2)}
                  </span>
                )}
              </>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-brand transition-transform group-hover:translate-x-0.5">
            View course
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function formatDuration(val) {
  if (!val && val !== 0) return "—";
  const seconds = Number(val);
  if (isNaN(seconds)) return "—";
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  return `${hours}h`;
}
