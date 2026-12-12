"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export function AnalyticsCard({
  title,
  value,
  change,
  changeLabel = "vs last period",
  icon: Icon,
  loading = false,
  className,
  format = "number",
}) {
  const formatValue = (val) => {
    if (val === null || val === undefined) return "-";
    switch (format) {
      case "currency":
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(val);
      case "percent":
        return `${val}%`;
      default:
        return new Intl.NumberFormat("en-US").format(val);
    }
  };

  if (loading) {
    return (
      <div
        className={cn(
          "rounded-[20px] border border-border bg-surface p-5",
          className
        )}
      >
        <div className="mb-3 flex items-center justify-between">
          <Skeleton className="h-4 w-24 bg-soft" />
          <Skeleton className="size-9 rounded-[10px] bg-soft" />
        </div>
        <Skeleton className="mb-2 h-8 w-28 bg-soft" />
        <Skeleton className="h-4 w-20 bg-soft" />
      </div>
    );
  }

  const isPositive = change > 0;
  const isNegative = change < 0;

  return (
    <div
      className={cn(
        "rounded-[20px] border border-border bg-surface p-5 shadow-[0_4px_16px_rgba(20,45,48,0.04)] transition-all hover:border-brand/40",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-ink-muted">{title}</p>
        {Icon && (
          <div className="flex size-9 items-center justify-center rounded-[10px] bg-brand-tint text-brand">
            <Icon className="size-4" />
          </div>
        )}
      </div>

      <div className="mt-3 text-3xl font-semibold tracking-tight text-ink">
        {formatValue(value)}
      </div>

      {change !== undefined && change !== null && (
        <div className="mt-3 flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              isPositive
                ? "bg-brand-tint text-brand"
                : isNegative
                ? "bg-brand-danger/10 text-brand-danger"
                : "bg-soft text-ink-muted"
            )}
          >
            {isPositive ? (
              <TrendingUp className="size-3" />
            ) : isNegative ? (
              <TrendingDown className="size-3" />
            ) : (
              <Minus className="size-3" />
            )}
            {isPositive ? "+" : ""}
            {Number(change).toFixed(1)}%
          </span>
          <span className="text-xs text-ink-muted">{changeLabel}</span>
        </div>
      )}
    </div>
  );
}

export default AnalyticsCard;
