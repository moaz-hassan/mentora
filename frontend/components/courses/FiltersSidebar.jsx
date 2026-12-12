"use client";

import { Check, Star, X } from "lucide-react";

/**
 * Mentora Course Catalog Filters Sidebar — aligned to Figma 02 Course Catalog v2 (36:375):
 * Clean solid surface card (rounded-[20px] border-border bg-surface), teal checkboxes,
 * crisp section hierarchy (Category · Skill Level · Price · Minimum Rating · Language),
 * full light & dark mode token support.
 */
export default function FiltersSidebar({
  categories = [],
  selectedCategories = [],
  toggleCategory,
  priceFilters = [],
  selectedPriceFilters = [],
  togglePriceFilter,
  levels = [],
  selectedLevels = [],
  toggleLevel,
  selectedRating = 0,
  setSelectedRating,
  onClearAll,
  activeFiltersCount = 0,
  setCurrentPage,
  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,
  language,
  setLanguage,
}) {
  return (
    <aside className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_2px_12px_rgba(20,45,48,0.04)] dark:shadow-none">
      {/* Subtle Header (only shows clear action when filters are active) */}
      {activeFiltersCount > 0 && (
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5 bg-soft/50">
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            {activeFiltersCount} Active {activeFiltersCount === 1 ? "Filter" : "Filters"}
          </span>
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand hover:text-brand-hover transition-colors cursor-pointer"
          >
            <X className="size-3.5" />
            Clear all
          </button>
        </div>
      )}

      <div className="p-5 space-y-6">
        {/* Category */}
        <div>
          <h4 className="mb-3 text-[13px] font-semibold text-ink">Category</h4>
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {categories.map((category) => {
              const isChecked = selectedCategories.includes(category.id);
              const count = category.courses_count ?? category.coursesCount;
              return (
                <label
                  key={category.id}
                  onClick={() => toggleCategory(category.id)}
                  className="flex items-center justify-between gap-2 cursor-pointer group select-none"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                        isChecked
                          ? "border-brand bg-brand text-brand-foreground"
                          : "border-border bg-canvas group-hover:border-brand/60"
                      }`}
                    >
                      {isChecked && <Check className="size-3 stroke-[3]" />}
                    </span>
                    <span
                      className={`truncate text-[13.5px] transition-colors ${
                        isChecked
                          ? "font-semibold text-ink"
                          : "text-ink-muted group-hover:text-ink"
                      }`}
                    >
                      {category.name}
                    </span>
                  </span>
                  {typeof count === "number" && (
                    <span className="text-[12px] tabular-nums text-ink-muted/80 shrink-0">
                      {count}
                    </span>
                  )}
                </label>
              );
            })}
            {categories.length === 0 && (
              <p className="text-[13px] text-ink-muted italic">
                Loading categories...
              </p>
            )}
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* Skill Level */}
        <div>
          <h4 className="mb-3 text-[13px] font-semibold text-ink">
            Skill Level
          </h4>
          <div className="space-y-2.5">
            {levels.map((level) => {
              const isChecked = selectedLevels.includes(level);
              return (
                <label
                  key={level}
                  onClick={() => toggleLevel(level)}
                  className="flex items-center gap-2.5 cursor-pointer group select-none"
                >
                  <span
                    className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                      isChecked
                        ? "border-brand bg-brand text-brand-foreground"
                        : "border-border bg-canvas group-hover:border-brand/60"
                    }`}
                  >
                    {isChecked && <Check className="size-3 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-[13.5px] capitalize transition-colors ${
                      isChecked
                        ? "font-semibold text-ink"
                        : "text-ink-muted group-hover:text-ink"
                    }`}
                  >
                    {level}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* Price */}
        <div>
          <h4 className="mb-3 text-[13px] font-semibold text-ink">Price</h4>
          <div className="space-y-2.5">
            {priceFilters.map((filter) => {
              const isChecked = selectedPriceFilters.includes(filter.value);
              return (
                <label
                  key={filter.value}
                  onClick={() => togglePriceFilter(filter.value)}
                  className="flex items-center gap-2.5 cursor-pointer group select-none"
                >
                  <span
                    className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                      isChecked
                        ? "border-brand bg-brand text-brand-foreground"
                        : "border-border bg-canvas group-hover:border-brand/60"
                    }`}
                  >
                    {isChecked && <Check className="size-3 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-[13.5px] transition-colors ${
                      isChecked
                        ? "font-semibold text-ink"
                        : "text-ink-muted group-hover:text-ink"
                    }`}
                  >
                    {filter.label}
                  </span>
                </label>
              );
            })}
          </div>

          {/* Min / Max Price Range */}
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={minPrice || ""}
              onChange={(e) =>
                setMinPrice ? setMinPrice(Number(e.target.value)) : null
              }
              placeholder="Min $"
              className="h-9 w-full rounded-[10px] border border-border bg-canvas px-3 text-[13px] text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
            <input
              type="number"
              min={0}
              value={maxPrice || ""}
              onChange={(e) =>
                setMaxPrice ? setMaxPrice(Number(e.target.value)) : null
              }
              placeholder="Max $"
              className="h-9 w-full rounded-[10px] border border-border bg-canvas px-3 text-[13px] text-ink placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* Minimum Rating */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-[13px] font-semibold text-ink">
              Minimum Rating
            </h4>
            {selectedRating > 0 && (
              <button
                type="button"
                onClick={() => setSelectedRating(0)}
                className="text-[11.5px] font-semibold text-brand hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <div className="space-y-2.5">
            {[4.5, 4, 3].map((rating) => {
              const isChecked = selectedRating === rating;
              return (
                <label
                  key={rating}
                  onClick={() =>
                    setSelectedRating(isChecked ? 0 : rating)
                  }
                  className="flex items-center gap-2.5 cursor-pointer group select-none"
                >
                  <span
                    className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                      isChecked
                        ? "border-brand bg-brand text-brand-foreground"
                        : "border-border bg-canvas group-hover:border-brand/60"
                    }`}
                  >
                    {isChecked && <Check className="size-3 stroke-[3]" />}
                  </span>
                  <span className="flex items-center gap-1.5 text-[13.5px]">
                    <Star className="size-3.5 fill-amber-400 text-amber-400 shrink-0" />
                    <span
                      className={
                        isChecked
                          ? "font-semibold text-ink"
                          : "text-ink-muted group-hover:text-ink"
                      }
                    >
                      {rating.toFixed(1)} &amp; up
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* Language */}
        <div>
          <h4 className="mb-2.5 text-[13px] font-semibold text-ink">
            Language
          </h4>
          <select
            value={language || ""}
            onChange={(e) => {
              if (setLanguage) setLanguage(e.target.value);
              if (setCurrentPage) setCurrentPage(1);
            }}
            className="h-9 w-full rounded-[10px] border border-border bg-canvas px-3 text-[13px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 cursor-pointer"
          >
            <option value="">All Languages</option>
            <option value="English">English</option>
            <option value="Arabic">Arabic</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
          </select>
        </div>
      </div>
    </aside>
  );
}
