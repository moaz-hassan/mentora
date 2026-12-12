"use client";

import * as React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const handleToggle = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={handleToggle}
      className="relative inline-flex h-[28px] w-[52px] shrink-0 items-center rounded-full border border-border bg-soft p-[2px] transition-colors duration-200 hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 cursor-pointer"
    >
      {/* Background track icons */}
      <Sun
        className={`pointer-events-none absolute left-[6px] size-3.5 transition-opacity duration-200 ${
          isDark ? "text-ink-muted/50 opacity-70" : "opacity-0"
        }`}
      />
      <Moon
        className={`pointer-events-none absolute right-[6px] size-3.5 transition-opacity duration-200 ${
          isDark ? "opacity-0" : "text-ink-muted/60 opacity-80"
        }`}
      />

      {/* Sliding thumb */}
      <span
        className={`flex size-[22px] items-center justify-center rounded-full bg-surface shadow-sm ring-1 ring-ink/5 transition-transform duration-200 ease-out ${
          isDark ? "translate-x-[24px]" : "translate-x-0"
        }`}
      >
        {isDark ? (
          <Moon className="size-3 text-brand" />
        ) : (
          <Sun className="size-3 text-amber-500" />
        )}
      </span>
    </button>
  );
}
