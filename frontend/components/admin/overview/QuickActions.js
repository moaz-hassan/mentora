import Link from "next/link";
import { FileCheck, Users, AlertCircle, TrendingUp, ArrowRight } from "lucide-react";

export function QuickActions() {
  const actions = [
    {
      label: "Review Courses",
      sub: "Approve or request edits",
      href: "/dashboard/admin/courses/pending",
      icon: FileCheck,
    },
    {
      label: "Manage Users",
      sub: "Roles, verification & status",
      href: "/dashboard/admin/users",
      icon: Users,
    },
    {
      label: "Moderation Reports",
      sub: "Investigate flagged items",
      href: "/dashboard/admin/reports",
      icon: AlertCircle,
    },
    {
      label: "Platform Analytics",
      sub: "Revenue, funnels & cohorts",
      href: "/dashboard/admin/analytics",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="rounded-[20px] border border-border bg-surface p-6">
      <h2 className="mb-4 text-base font-semibold text-ink">Quick Actions</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              href={action.href}
              className="group flex items-center justify-between rounded-[14px] border border-border bg-soft p-4 transition-all hover:border-brand/50 hover:bg-surface"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
                  <Icon className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink group-hover:text-brand">
                    {action.label}
                  </p>
                  <p className="text-xs text-ink-muted">{action.sub}</p>
                </div>
              </div>
              <ArrowRight className="size-4 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
