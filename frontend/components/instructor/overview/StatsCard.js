import Link from "next/link";

export function StatsCard({ name, value, icon: Icon, change, changeType, href }) {
  const pillStyle =
    changeType === "positive"
      ? "bg-brand-tint text-brand"
      : changeType === "warning"
      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
      : changeType === "negative"
      ? "bg-brand-danger/10 text-brand-danger"
      : "bg-soft text-ink-muted";

  return (
    <Link
      href={href}
      className="group block rounded-[20px] border border-border bg-surface p-5 shadow-[0_4px_16px_rgba(20,45,48,0.04)] transition-all hover:border-brand/50 hover:shadow-[0_10px_28px_rgba(20,45,48,0.08)]"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-ink-muted">{name}</p>
        <div className="flex size-9 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
          <Icon className="size-4" />
        </div>
      </div>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
        {value}
      </p>

      <div className="mt-3 flex items-center justify-between">
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${pillStyle}`}
        >
          {change}
        </span>
      </div>
    </Link>
  );
}
