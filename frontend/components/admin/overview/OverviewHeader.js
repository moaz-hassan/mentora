import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function OverviewHeader() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          PLATFORM COMMAND CENTER · GOVERNANCE
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          Admin Overview
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Monitor platform health, moderation queues, revenue, and user growth.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href="/dashboard/admin/analytics"
          className="inline-flex h-10 items-center rounded-[12px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
        >
          View Analytics
        </Link>
        <Link
          href="/dashboard/admin/courses/pending"
          className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
        >
          Review Queue
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
