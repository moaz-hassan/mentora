import Link from "next/link";
import { DollarSign, TrendingUp, MessageSquare, ArrowRight } from "lucide-react";

const ACTIONS = [
  {
    href: "/dashboard/instructor/earnings",
    label: "Earnings & Payouts",
    sub: "View Stripe net revenue & statements",
    icon: DollarSign,
  },
  {
    href: "/dashboard/instructor/analytics",
    label: "Course Analytics",
    sub: "Track completion, watch time & quizzes",
    icon: TrendingUp,
  },
  {
    href: "/dashboard/instructor/chats",
    label: "Student Chats",
    sub: "Reply to live course rooms & DMs",
    icon: MessageSquare,
  },
];

export function QuickActionsSection() {
  return (
    <div className="rounded-[20px] border border-border bg-surface p-6">
      <h2 className="mb-4 text-lg font-semibold text-ink">Quick Actions</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {ACTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center justify-between rounded-[14px] border border-border bg-soft p-4 transition-all hover:border-brand/50 hover:bg-surface"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
                  <Icon className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink group-hover:text-brand">
                    {item.label}
                  </p>
                  <p className="text-xs text-ink-muted">{item.sub}</p>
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
