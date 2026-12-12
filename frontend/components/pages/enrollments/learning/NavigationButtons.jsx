"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function NavigationButtons({
  hasPrevious = false,
  hasNext = false,
  autoplay = false,
  onPrevious,
  onNext,
  onAutoplayToggle,
  hideAutoplay = false,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onPrevious}
          disabled={!hasPrevious}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[12px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-brand/50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="size-4" />
          Previous
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!hasNext}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[12px] bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-45 dark:text-[#092D2C]"
        >
          Next Lesson
          <ChevronRight className="size-4" />
        </button>
      </div>

      {!hideAutoplay && (
        <div className="flex items-center gap-2">
          <Checkbox
            id="autoplay"
            checked={autoplay}
            onCheckedChange={onAutoplayToggle}
          />
          <label
            htmlFor="autoplay"
            className="cursor-pointer text-sm font-medium text-ink-muted"
          >
            Autoplay next lesson
          </label>
        </div>
      )}
    </div>
  );
}
