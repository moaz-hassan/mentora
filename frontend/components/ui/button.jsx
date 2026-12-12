import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Mentora Button — aligned to Figma 01 Design System:
 * Default teal (#087F79 / dark #66D9C6) · Hover cyan (#0B7991 / #82D8EA)
 * Focus visible 3px ring · Pressed deep teal · Disabled neutral · Control radius 12px
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] text-sm font-semibold transition-all duration-150 cursor-pointer disabled:pointer-events-none disabled:bg-[#E0E7E6] disabled:text-[#52696D] disabled:border-[#E0E7E6] dark:disabled:bg-[#1C2D31] dark:disabled:text-[#7D9494] dark:disabled:border-[#304347] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-[3px] focus-visible:ring-brand-cyan/60 focus-visible:border-brand-cyan aria-invalid:ring-brand-danger/30 aria-invalid:border-brand-danger",
  {
    variants: {
      variant: {
        default:
          "bg-brand text-brand-foreground border border-brand hover:bg-brand-hover hover:border-brand-hover active:bg-brand-pressed",
        destructive:
          "bg-brand-danger text-white dark:text-[#102B2C] border border-brand-danger hover:opacity-90 focus-visible:ring-brand-danger/30",
        outline:
          "bg-surface text-ink border border-border hover:bg-soft hover:border-brand/50 active:bg-brand-tint/40",
        secondary:
          "bg-soft text-ink border border-border hover:bg-brand-tint hover:text-brand",
        ghost:
          "text-ink hover:bg-soft hover:text-brand",
        link: "text-brand underline-offset-4 hover:underline font-semibold",
      },
      size: {
        default: "min-h-[44px] px-5 py-2.5 has-[>svg]:px-4",
        sm: "h-9 rounded-[10px] gap-1.5 px-3.5 text-xs has-[>svg]:px-2.5",
        lg: "min-h-[48px] rounded-[12px] px-5 py-3 text-sm has-[>svg]:px-4",
        icon: "size-11 rounded-[12px]",
        "icon-sm": "size-9 rounded-[10px]",
        "icon-lg": "size-12 rounded-[12px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}) {
  const Comp = asChild ? Slot : "button";

  if (asChild) {
    return (
      <Comp
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </Comp>
    );
  }

  return (
    <Comp
      data-slot="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </Comp>
  );
}

export { Button, buttonVariants };
