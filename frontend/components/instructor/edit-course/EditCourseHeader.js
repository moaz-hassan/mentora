import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function EditCourseHeader({ courseTitle }) {
  return (
    <div className="mb-8">
      <Link
        href="/dashboard/instructor/courses"
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand transition-colors hover:text-brand-hover"
      >
        <ArrowLeft className="size-4" />
        Back to My Courses
      </Link>
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
        CURRICULUM & LESSON EDITOR
      </p>
      <h1 className="text-3xl font-semibold tracking-tight text-ink">
        Edit Course{courseTitle ? `: ${courseTitle}` : ""}
      </h1>
      <p className="mt-1 text-sm text-ink-muted">
        Update chapters, HLS video lessons, downloadable resources, and quizzes.
      </p>
    </div>
  );
}
