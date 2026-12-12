import React from "react";
import { X } from "lucide-react";
import FiltersSidebar from "@/components/courses/FiltersSidebar";

export default function MobileFilterDialog({
  isOpen,
  onClose,
  allCategories,
  selectedCategories,
  toggleCategory,
  priceFilters,
  selectedPriceFilters,
  togglePriceFilter,
  levels,
  selectedLevels,
  toggleLevel,
  selectedRating,
  setSelectedRating,
  clearAllFilters,
  activeFiltersCount,
  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,
  language,
  setLanguage,
  setCurrentPage,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="absolute inset-0 bg-ink/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="absolute right-0 top-0 bottom-0 flex w-full max-w-sm flex-col border-l border-border bg-canvas text-ink shadow-2xl">
        <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-4">
          <h2 className="text-[16px] font-semibold text-ink">Filters</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="flex size-8 items-center justify-center rounded-full border border-border bg-canvas text-ink hover:border-brand hover:text-brand cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <FiltersSidebar
            categories={allCategories}
            selectedCategories={selectedCategories}
            toggleCategory={toggleCategory}
            priceFilters={priceFilters}
            selectedPriceFilters={selectedPriceFilters}
            togglePriceFilter={togglePriceFilter}
            levels={levels}
            selectedLevels={selectedLevels}
            toggleLevel={toggleLevel}
            selectedRating={selectedRating}
            setSelectedRating={setSelectedRating}
            onClearAll={clearAllFilters}
            activeFiltersCount={activeFiltersCount}
            minPrice={minPrice}
            maxPrice={maxPrice}
            setMinPrice={setMinPrice}
            setMaxPrice={setMaxPrice}
            language={language}
            setLanguage={setLanguage}
            setCurrentPage={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
}
