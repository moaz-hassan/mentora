import { Users, BookOpen, FileCheck, AlertCircle } from "lucide-react";

export function StatsGrid({ stats }) {
  const statCards = [
    {
      name: "Total Users",
      value: (stats.totalUsers || 0).toLocaleString(),
      icon: Users,
      change: "Registered accounts",
      changeType: "neutral",
    },
    {
      name: "Active Courses",
      value: (stats.totalCourses || 0).toLocaleString(),
      icon: BookOpen,
      change: "Catalog total",
      changeType: "positive",
    },
    {
      name: "Pending Reviews",
      value: (stats.pendingReviews || 0).toLocaleString(),
      icon: FileCheck,
      change: stats.pendingReviews > 0 ? "Needs review" : "All clear",
      changeType: stats.pendingReviews > 0 ? "warning" : "positive",
    },
    {
      name: "Open Reports",
      value: (stats.openReports || 0).toLocaleString(),
      icon: AlertCircle,
      change: stats.openReports > 0 ? "Action required" : "All clear",
      changeType: stats.openReports > 0 ? "danger" : "positive",
    },
  ];

  const getPillClass = (type) => {
    if (type === "positive") return "bg-brand-tint text-brand";
    if (type === "warning")
      return "bg-amber-500/15 text-amber-700 dark:text-amber-300";
    if (type === "danger") return "bg-brand-danger/10 text-brand-danger";
    return "bg-soft text-ink-muted";
  };

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.name}
            className="rounded-[20px] border border-border bg-surface p-5 shadow-[0_4px_16px_rgba(20,45,48,0.04)] transition-all hover:border-brand/40"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-ink-muted">
                {stat.name}
              </p>
              <div className="flex size-9 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
                <Icon className="size-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
              {stat.value}
            </p>
            <span
              className={`mt-3 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getPillClass(
                stat.changeType
              )}`}
            >
              {stat.change}
            </span>
          </div>
        );
      })}
    </div>
  );
}
