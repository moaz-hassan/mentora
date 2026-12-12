import { AlertCircle, CheckCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

export function AlertsSection({ stats }) {
  const alerts = [];

  if (stats.pendingReviews > 0) {
    alerts.push({
      message: `You have ${stats.pendingReviews} course${
        stats.pendingReviews > 1 ? "s" : ""
      } pending admin review.`,
      actionUrl: "/dashboard/admin/courses/pending",
      actionText: "Open Course Queue",
    });
  }

  if (stats.openReports > 0) {
    alerts.push({
      message: `You have ${stats.openReports} open moderation report${
        stats.openReports > 1 ? "s" : ""
      } requiring attention.`,
      actionUrl: "/dashboard/admin/reports",
      actionText: "Open Reports",
    });
  }

  if (alerts.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-[16px] border border-brand/25 bg-brand-tint px-5 py-4">
        <CheckCircle className="size-5 shrink-0 text-brand" />
        <p className="text-sm font-medium text-ink">
          <strong className="font-semibold text-brand">All clear</strong> — no
          pending course reviews or open moderation reports right now.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert, index) => (
        <div
          key={index}
          className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-amber-500/25 bg-amber-500/10 px-5 py-3.5"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="size-5 shrink-0 text-amber-600 dark:text-amber-300" />
            <p className="text-sm font-medium text-ink">{alert.message}</p>
          </div>
          {alert.actionUrl && (
            <Link
              href={alert.actionUrl}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline dark:text-amber-300"
            >
              {alert.actionText}
              <ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
