"use client";

import { useState, useEffect, Suspense } from "react";
import axios from "axios";
import searchCourses from "@/lib/apiCalls/courses/getAllCourses.apiCall";
import { getApiBaseUrl } from "@/lib/utils/apiHelpers";
import FiltersSidebar from "@/components/courses/FiltersSidebar";
import CourseCard from "@/components/courses/CourseCard";
import Pagination from "@/components/courses/Pagination";
import { useCourseFilters } from "@/hooks/courses/useCourseFilters";
import MobileFilterDialog from "@/components/courses/MobileFilterDialog";
import Link from "next/link";
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Home,
  Search,
  Loader2,
  X,
} from "lucide-react";

const API_URL = getApiBaseUrl();

function CoursesSearchContent() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState(null);
  const [allCategories, setAllCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCourses, setTotalCourses] = useState(0);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const coursesPerPage = 12;

  const priceFilters = [
    { label: "Free", value: "free" },
    { label: "Paid", value: "paid" },
  ];

  const levels = ["beginner", "intermediate", "advanced"];
  const sortOptions = [
    { value: "popularity", label: "Most Popular" },
    { value: "rating", label: "Highest Rated" },
    { value: "newest", label: "Newest First" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
    { value: "relevance", label: "Most Relevant" },
  ];

  const { filters, setters, actions, activeFiltersCount } = useCourseFilters(
    [],
    coursesPerPage
  );

  const {
    searchQuery,
    selectedCategories,
    selectedPriceFilters,
    selectedLevels,
    selectedRating,
    sortBy,
    currentPage,
  } = filters;

  const {
    setSearchQuery,
    setSelectedRating,
    setSortBy,
    setCurrentPage,
    setMinPrice,
    setMaxPrice,
    setLanguage,
  } = setters;

  const {
    toggleCategory,
    togglePriceFilter,
    toggleLevel,
    clearAllFilters,
    handlePageChange,
  } = actions;

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/categories`);
      if (res.data.success) {
        setAllCategories(res.data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setCurrentPage(1);
    fetchCourses();
  };

  useEffect(() => {
    fetchCourses();
  }, [
    selectedCategories,
    selectedPriceFilters,
    selectedLevels,
    selectedRating,
    sortBy,
    currentPage,
    searchQuery,
    filters.minPrice,
    filters.maxPrice,
    filters.language,
  ]);

  const fetchCourses = async (customQuery = null) => {
    try {
      setLoading(true);
      setError(null);

      const result = await searchCourses({
        search: customQuery ?? searchQuery,
        categories: selectedCategories,
        levels: selectedLevels,
        priceFilters: selectedPriceFilters,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        language: filters.language,
        rating: selectedRating,
        sortBy: sortBy,
        page: currentPage,
        limit: coursesPerPage,
      });

      if (result.success) {
        setCourses(result.data.courses);
        setTotalPages(result.data.pagination.total_pages);
        setTotalCourses(result.data.pagination.total);
      } else {
        setError(result.error || "Failed to load courses");
        setCourses([]);
      }
    } catch (err) {
      console.error("Error fetching courses:", err);
      setError(err.message || "Failed to load courses");
      setCourses([]);
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
    }
  };

  const getCategoryName = (catId) => {
    const cat = allCategories.find((c) => c.id === catId);
    return cat?.name || catId;
  };

  if (isInitialLoad && loading) {
    return <CoursesSkeleton />;
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Mentora v2 Editorial Catalog Header Band */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <nav className="mb-4 flex items-center gap-2 text-xs font-medium text-ink-muted">
            <Link
              href="/"
              className="inline-flex items-center gap-1 transition-colors hover:text-brand"
            >
              <Home className="size-3.5" />
              Home
            </Link>
            <ChevronRight className="size-3.5 opacity-60" />
            <span className="text-ink">Courses</span>
          </nav>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                Course Catalog · {totalCourses.toLocaleString()}{" "}
                {totalCourses === 1 ? "Course" : "Courses"}
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Explore All Courses
              </h1>
            </div>

            {/* Search + Sort Toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <form onSubmit={handleSearch} className="relative w-full sm:w-[320px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by skill, topic, or instructor..."
                  className="h-11 w-full rounded-[12px] border border-border bg-soft pl-10 pr-9 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setCurrentPage(1);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                    aria-label="Clear search"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </form>

              <div className="relative shrink-0">
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Sort courses"
                  className="h-11 w-full appearance-none rounded-[12px] border border-border bg-surface pl-4 pr-9 text-sm font-medium text-ink transition-colors hover:border-brand/50 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 sm:w-[196px]"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      Sort: {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeFiltersCount > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <span className="text-xs font-medium text-ink-muted">
                Active filters:
              </span>
              {selectedCategories.map((catId) => (
                <span
                  key={catId}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand"
                >
                  {getCategoryName(catId)}
                  <button
                    onClick={() => toggleCategory(catId)}
                    className="transition-opacity hover:opacity-70"
                    aria-label={`Remove ${getCategoryName(catId)}`}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
              {selectedLevels.map((lvl) => (
                <span
                  key={lvl}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold capitalize text-brand"
                >
                  {lvl}
                  <button
                    onClick={() => toggleLevel(lvl)}
                    className="transition-opacity hover:opacity-70"
                    aria-label={`Remove ${lvl}`}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
              {selectedPriceFilters.map((pf) => (
                <span
                  key={pf}
                  className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs font-semibold capitalize text-ink"
                >
                  {pf}
                  <button
                    onClick={() => togglePriceFilter(pf)}
                    className="transition-opacity hover:opacity-70"
                    aria-label={`Remove ${pf}`}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
              {selectedRating > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
                  ★ {selectedRating}+
                  <button
                    onClick={() => setSelectedRating(0)}
                    className="transition-opacity hover:opacity-70"
                    aria-label="Remove rating filter"
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              )}
              <button
                onClick={clearAllFilters}
                className="ml-1 text-xs font-semibold text-brand hover:underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Catalog Workspace: Sticky Filter Sidebar + 3-Col Course Grid */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Desktop Sticky Filter Sidebar */}
          <div className="hidden w-[272px] shrink-0 lg:block">
            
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
                setSelectedRating={(r) => {
                  setSelectedRating(r);
                  setCurrentPage(1);
                }}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                setCurrentPage={setCurrentPage}
                minPrice={filters.minPrice}
                maxPrice={filters.maxPrice}
                setMinPrice={setMinPrice}
                setMaxPrice={setMaxPrice}
                language={filters.language}
                setLanguage={setLanguage}
                onClearAll={clearAllFilters}
                activeFiltersCount={activeFiltersCount}
              />
          
          </div>

          {/* Right Results Column */}
          <div className="min-w-0 flex-1">
            {/* Mobile Filter Trigger & Results Summary */}
            <div className="mb-6 flex items-center justify-between gap-4">
              <p className="text-sm text-ink-muted">
                Showing{" "}
                <span className="font-semibold text-ink">
                  {courses.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-ink">
                  {totalCourses.toLocaleString()}
                </span>{" "}
                {totalCourses === 1 ? "course" : "courses"}
              </p>

              <button
                onClick={() => setShowMobileFilters(true)}
                className="inline-flex items-center gap-2 rounded-[12px] border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-brand/50 lg:hidden"
              >
                <SlidersHorizontal className="size-4 text-brand" />
                Filters
                {activeFiltersCount > 0 && (
                  <span className="rounded-full bg-brand px-1.5 py-0.5 text-[11px] font-semibold text-white dark:text-[#092D2C]">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>

            {error && (
              <div className="mb-6 rounded-[20px] border border-brand-danger/30 bg-brand-danger/10 p-6">
                <h3 className="mb-1 text-sm font-semibold text-brand-danger">
                  Error Loading Courses
                </h3>
                <p className="text-sm text-ink-muted">{error}</p>
                <button
                  onClick={() => fetchCourses()}
                  className="mt-4 rounded-[12px] bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
                >
                  Try Again
                </button>
              </div>
            )}

            {loading && !isInitialLoad && (
              <div className="flex items-center justify-center py-16">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="size-8 animate-spin text-brand" />
                  <span className="text-sm text-ink-muted">
                    Updating catalog...
                  </span>
                </div>
              </div>
            )}

            {!loading && !error && courses.length === 0 ? (
              <div className="rounded-[20px] border border-border bg-surface p-12 text-center">
                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-brand-tint text-brand">
                  <Search className="size-7" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-ink">
                  No courses match your filters
                </h3>
                <p className="mx-auto mb-6 max-w-md text-sm text-ink-muted">
                  Try broadening your search keywords or clearing a few active
                  filters to discover more learning tracks.
                </p>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="rounded-[12px] bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              !loading && (
                <>
                  <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {courses.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </>
              )
            )}
          </div>
        </div>
      </div>

      <MobileFilterDialog
        isOpen={showMobileFilters}
        onClose={() => setShowMobileFilters(false)}
        allCategories={allCategories}
        selectedCategories={selectedCategories}
        toggleCategory={toggleCategory}
        priceFilters={priceFilters}
        selectedPriceFilters={selectedPriceFilters}
        togglePriceFilter={togglePriceFilter}
        levels={levels}
        selectedLevels={selectedLevels}
        toggleLevel={toggleLevel}
        selectedRating={selectedRating}
        setSelectedRating={(r) => {
          setSelectedRating(r);
          setCurrentPage(1);
        }}
        clearAllFilters={clearAllFilters}
        activeFiltersCount={activeFiltersCount}
      />
    </div>
  );
}

function CoursesSkeleton() {
  return (
    <div className="min-h-screen bg-canvas">
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-3 h-4 w-36 animate-pulse rounded bg-soft" />
          <div className="h-9 w-72 animate-pulse rounded-lg bg-soft" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex gap-8">
          <div className="hidden w-[272px] shrink-0 lg:block">
            <div className="h-[540px] animate-pulse rounded-[20px] border border-border bg-surface" />
          </div>
          <div className="grid flex-1 grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[20px] border border-border bg-surface p-[18px]"
              >
                <div className="mb-4 h-[164px] animate-pulse rounded-[12px] bg-soft" />
                <div className="space-y-3">
                  <div className="h-3 w-24 animate-pulse rounded bg-soft" />
                  <div className="h-5 w-full animate-pulse rounded bg-soft" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-soft" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CoursesSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-ink-muted">
          Loading courses...
        </div>
      }
    >
      <CoursesSearchContent />
    </Suspense>
  );
}
