import Link from "next/link";
import { BookOpen, Plus, Users, Star, ArrowRight } from "lucide-react";

function getStatusBadge(status) {
  const statusConfig = {
    approved: "bg-brand-tint text-brand",
    pending: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    under_review: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    rejected: "bg-brand-danger/10 text-brand-danger",
    draft: "bg-soft text-ink-muted",
  };
  return statusConfig[status] || "bg-soft text-ink-muted";
}

function getStatusText(status) {
  const statusTexts = {
    approved: "Published",
    pending: "Pending Review",
    under_review: "Under Review",
    rejected: "Needs Revision",
    draft: "Draft",
  };
  return statusTexts[status] || status;
}

export function RecentCoursesSection({ courses }) {
  return (
    <div className="rounded-[20px] border border-border bg-surface p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Recent Courses</h2>
          <p className="text-xs text-ink-muted">
            Your latest published and in-progress tracks
          </p>
        </div>
        <Link
          href="/dashboard/instructor/courses"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
        >
          View all
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-[16px] bg-soft py-12 text-center">
          <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-brand-tint text-brand">
            <BookOpen className="size-6" />
          </div>
          <p className="mb-4 text-sm text-ink-muted">
            You haven&apos;t created any courses yet.
          </p>
          <Link
            href="/dashboard/instructor/create-course"
            className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
          >
            <Plus className="size-4" />
            Create Your First Course
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/dashboard/instructor/courses/${course.id}/edit`}
              className="group overflow-hidden rounded-[16px] border border-border bg-canvas transition-all hover:border-brand/50 hover:shadow-md"
            >
              <div className="h-36 w-full overflow-hidden bg-brand-tint">
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-brand">
                    <BookOpen className="size-8" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="line-clamp-2 text-sm font-semibold text-ink group-hover:text-brand">
                    {course.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(
                      course.status
                    )}`}
                  >
                    {getStatusText(course.status)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3.5 text-brand" />
                    {course.students || 0} students
                  </span>
                  {course.rating > 0 && (
                    <span className="inline-flex items-center gap-1 font-semibold text-ink">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {course.rating.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
