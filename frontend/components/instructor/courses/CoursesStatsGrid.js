import { BarChart3, CheckCircle, AlertCircle, Clock } from "lucide-react";

export function CoursesStatsGrid({ courses }) {
  const stats = [
    {
      label: "Total Courses",
      value: courses.length,
      icon: BarChart3,
      pill: "All tracks",
    },
    {
      label: "Published",
      value: courses.filter((c) => c.status === "approved").length,
      icon: CheckCircle,
      pill: "Live",
    },
    {
      label: "Pending Review",
      value: courses.filter(
        (c) => c.status === "pending" || c.status === "under_review"
      ).length,
      icon: AlertCircle,
      pill: "In queue",
    },
    {
      label: "Drafts",
      value: courses.filter((c) => c.status === "draft").length,
      icon: Clock,
      pill: "In progress",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-[20px] border border-border bg-surface p-5 shadow-[0_4px_16px_rgba(20,45,48,0.04)]"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-ink-muted">
                {stat.label}
              </p>
              <div className="flex size-9 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
                <Icon className="size-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink">{stat.value}</p>
            <span className="mt-2 inline-flex rounded-full bg-soft px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
              {stat.pill}
            </span>
          </div>
        );
      })}
    </div>
  );
}
