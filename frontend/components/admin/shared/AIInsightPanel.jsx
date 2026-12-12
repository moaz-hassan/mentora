"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function AIInsightPanel({
  title = "Gemini AI Insights",
  insights = [],
  loading = false,
  onRefresh,
  collapsible = true,
  defaultOpen = true,
  className,
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (isRefreshing || !onRefresh) return;
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const getInsightIcon = (type) => {
    switch (type) {
      case "trend_up":
        return <TrendingUp className="size-4 text-brand" />;
      case "trend_down":
        return <TrendingDown className="size-4 text-brand-danger" />;
      case "warning":
        return <AlertTriangle className="size-4 text-amber-500" />;
      case "suggestion":
        return <Lightbulb className="size-4 text-brand" />;
      default:
        return <Sparkles className="size-4 text-brand" />;
    }
  };

  const getPriorityBadge = (priority) => {
    const cls =
      priority === "high"
        ? "bg-brand-danger/10 text-brand-danger"
        : priority === "medium"
        ? "bg-brand-tint text-brand"
        : "bg-soft text-ink-muted";
    return (
      <span
        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${cls}`}
      >
        {priority}
      </span>
    );
  };

  const body = (
    <div className="space-y-3 pt-4">
      {loading ? (
        Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-start gap-3 rounded-[12px] bg-soft p-3.5">
            <Skeleton className="size-4 rounded bg-border" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4 bg-border" />
              <Skeleton className="h-3 w-1/2 bg-border" />
            </div>
          </div>
        ))
      ) : insights.length === 0 ? (
        <div className="rounded-[12px] bg-soft py-6 text-center text-sm text-ink-muted">
          <Sparkles className="mx-auto mb-2 size-6 text-brand opacity-70" />
          <p>No insights available yet</p>
        </div>
      ) : (
        insights.map((insight, index) => (
          <div
            key={index}
            className="flex items-start gap-3 rounded-[12px] bg-soft p-3.5 transition-colors hover:bg-brand-tint/40"
          >
            <div className="mt-0.5 shrink-0">{getInsightIcon(insight.type)}</div>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-ink">{insight.title}</p>
                {insight.priority && getPriorityBadge(insight.priority)}
              </div>
              <p className="text-xs leading-relaxed text-ink-muted">
                {insight.description}
              </p>
              {insight.action && (
                <Button
                  variant="link"
                  size="sm"
                  className="mt-1 h-auto p-0 text-xs font-semibold text-brand"
                >
                  {insight.action}
                </Button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );

  if (!collapsible) {
    return (
      <div
        className={cn(
          "rounded-[20px] border border-brand/35 bg-surface p-6",
          className
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
              <Sparkles className="size-4 text-brand" />
              {title}
            </h3>
            <p className="text-xs text-ink-muted">
              AI-powered platform analysis and recommendations
            </p>
          </div>
          {onRefresh && (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing || loading}
              className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] border border-border bg-soft text-ink-muted transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-50"
            >
              <RefreshCw
                className={cn("size-4", isRefreshing && "animate-spin")}
              />
            </button>
          )}
        </div>
        {body}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-[20px] border border-brand/35 bg-surface p-6",
        className
      )}
    >
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center justify-between gap-3">
          <CollapsibleTrigger className="flex cursor-pointer items-center gap-2 text-base font-semibold text-ink hover:text-brand">
            <Sparkles className="size-4 text-brand" />
            <span>{title}</span>
            {isOpen ? (
              <ChevronUp className="size-4 text-ink-muted" />
            ) : (
              <ChevronDown className="size-4 text-ink-muted" />
            )}
          </CollapsibleTrigger>
          {onRefresh && (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing || loading}
              className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] border border-border bg-soft text-ink-muted transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-50"
            >
              <RefreshCw
                className={cn("size-4", isRefreshing && "animate-spin")}
              />
            </button>
          )}
        </div>
        <CollapsibleContent>{body}</CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export default AIInsightPanel;
