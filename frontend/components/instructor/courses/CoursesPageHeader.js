import Link from "next/link";
import { Plus } from "lucide-react";

export function CoursesPageHeader() {
  return (
    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          COURSE CATALOG MANAGEMENT
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          My Courses
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Create, publish, and maintain your Mentora courses and curriculum.
        </p>
      </div>
      <Link
        href="/dashboard/instructor/create-course"
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
      >
        <Plus className="size-4" />
        Create New Course
      </Link>
    </div>
  );
}
