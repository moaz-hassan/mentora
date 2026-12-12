import Link from "next/link";
import { Plus } from "lucide-react";

export function OverviewHeader() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          INSTRUCTOR STUDIO · CREATOR WORKSPACE
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          Studio Overview
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Track enrollments, Stripe earnings, course quality, and student activity.
        </p>
      </div>
      <Link
        href="/dashboard/instructor/create-course"
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
      >
        <Plus className="size-4" />
        Create Course
      </Link>
    </div>
  );
}
