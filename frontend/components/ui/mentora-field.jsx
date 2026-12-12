"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Mentora Persistent-Label Field (Figma 01 Design System):
 * - Min height 76px, rounded-[12px], 1px border (2px brand border on focus)
 * - Compact 12px semibold persistent label inside the surface
 * - Explicit feedback (helper / error / success) expands naturally beneath the value
 */
const MentoraField = React.forwardRef(
  (
    {
      label,
      id,
      helperText,
      error,
      success,
      disabled = false,
      rightSlot,
      className,
      inputClassName,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const fieldId = id || generatedId;
    const feedback = error || success || helperText;

    const borderState = disabled
      ? "bg-soft border-border opacity-80 cursor-not-allowed"
      : error
      ? "bg-surface border-brand-danger focus-within:border-brand-danger focus-within:ring-[3px] focus-within:ring-brand-danger/20"
      : success
      ? "bg-surface border-brand-success focus-within:border-brand-success focus-within:ring-[3px] focus-within:ring-brand-success/20"
      : "bg-surface border-border focus-within:border-2 focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand-cyan/20";

    return (
      <div
        className={cn(
          "relative flex min-h-[76px] w-full items-center rounded-[12px] border px-3.5 py-3 transition-all duration-150",
          borderState,
          className
        )}
      >
        <div className="flex flex-1 flex-col min-w-0">
          {label && (
            <label
              htmlFor={fieldId}
              className="text-[12px] font-semibold leading-[1.4] text-ink select-none"
            >
              {label}
            </label>
          )}
          <input
            ref={ref}
            id={fieldId}
            disabled={disabled}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              "w-full bg-transparent text-[14px] leading-[1.6] text-ink placeholder:text-ink-muted/80 focus:outline-none disabled:cursor-not-allowed disabled:text-ink-muted",
              inputClassName
            )}
            {...props}
          />
          {feedback && (
            <p
              className={cn(
                "mt-0.5 text-[12px] leading-[1.5]",
                error
                  ? "text-brand-danger"
                  : success
                  ? "text-brand-success"
                  : "text-ink-muted"
              )}
            >
              {feedback}
            </p>
          )}
        </div>
        {rightSlot && <div className="ml-3 shrink-0">{rightSlot}</div>}
      </div>
    );
  }
);

MentoraField.displayName = "MentoraField";

export { MentoraField };
export default MentoraField;
