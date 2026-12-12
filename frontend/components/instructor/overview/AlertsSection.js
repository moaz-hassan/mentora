import Link from "next/link";
import { FileCheck, MessageSquare, ArrowRight } from "lucide-react";

export function AlertsSection({ stats }) {
  if (stats.pendingReviews === 0 && stats.unreadMessages === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {stats.pendingReviews > 0 && (
        <Link
          href="/dashboard/instructor/pending-reviews"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-amber-500/25 bg-amber-500/10 px-5 py-3.5 transition-colors hover:bg-amber-500/15"
        >
          <div className="flex items-center gap-3">
            <FileCheck className="size-5 shrink-0 text-amber-600 dark:text-amber-300" />
            <p className="text-sm font-medium text-ink">
              <strong className="font-semibold">
                {stats.pendingReviews} course
                {stats.pendingReviews > 1 ? "s" : ""} pending review
              </strong>{" "}
              — awaiting admin approval.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
            View Pending Reviews
            <ArrowRight className="size-3.5" />
          </span>
        </Link>
      )}

      {stats.unreadMessages > 0 && (
        <Link
          href="/dashboard/instructor/chats"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-brand/25 bg-brand-tint px-5 py-3.5 transition-colors hover:opacity-90"
        >
          <div className="flex items-center gap-3">
            <MessageSquare className="size-5 shrink-0 text-brand" />
            <p className="text-sm font-medium text-ink">
              <strong className="font-semibold">
                {stats.unreadMessages} unread student message
                {stats.unreadMessages > 1 ? "s" : ""}
              </strong>{" "}
              waiting in your course chat rooms.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
            Open Chats
            <ArrowRight className="size-3.5" />
          </span>
        </Link>
      )}
    </div>
  );
}
