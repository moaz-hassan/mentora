"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(
          1,
          "...",
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages
        );
      } else {
        pages.push(
          1,
          "...",
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "...",
          totalPages
        );
      }
    }
    return pages;
  };

  return (
    <div className="mt-10 flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border bg-surface px-3.5 text-[13px] font-medium text-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ArrowLeft className="size-3.5" />
        <span className="hidden sm:inline">Prev</span>
      </button>

      <div className="mx-1 flex items-center gap-1">
        {getPageNumbers().map((page, index) =>
          page === "..." ? (
            <span
              key={`ellipsis-${index}`}
              className="flex h-9 min-w-[36px] items-center justify-center rounded-[10px] border border-border bg-surface text-[13px] text-ink-muted"
            >
              ...
            </span>
          ) : (
            <button
              type="button"
              key={page}
              onClick={() => onPageChange(page)}
              className={`h-9 min-w-[36px] rounded-[10px] text-[13px] font-semibold transition-colors cursor-pointer ${
                page === currentPage
                  ? "bg-brand text-brand-foreground shadow-xs"
                  : "border border-border bg-surface text-ink hover:border-brand hover:text-brand"
              }`}
            >
              {page}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border bg-surface px-3.5 text-[13px] font-medium text-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <span className="hidden sm:inline">Next</span>
        <ArrowRight className="size-3.5" />
      </button>
    </div>
  );
}
