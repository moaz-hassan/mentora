"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, Star, BookOpen } from "lucide-react";
import searchCourses from "@/lib/apiCalls/courses/getAllCourses.apiCall";
import { getCategories } from "@/lib/apiCalls/categories/getCategories.apiCall";

function computeDisplayPrice(course) {
  const basePrice = Number(course.price) || 0;
  if (basePrice <= 0) return "Free";

  if (course.have_discount && course.discount_value) {
    let discounted = basePrice;
    if (course.discount_type === "percentage") {
      discounted = basePrice * (1 - Number(course.discount_value) / 100);
    } else if (course.discount_type === "fixed") {
      discounted = Math.max(0, basePrice - Number(course.discount_value));
    }
    return discounted <= 0 ? "Free" : `$${discounted.toFixed(2)}`;
  }

  return `$${basePrice.toFixed(2)}`;
}

function EditorialCourseCard({ course, categoryNameMap }) {
  const [imgFailed, setImgFailed] = useState(false);

  const resolvedCategory =
    categoryNameMap.get(course.category) ||
    course.Category?.name ||
    course.category ||
    "Course";

  const instructorName =
    course.instructor ||
    (course.Instructor
      ? `${course.Instructor.first_name || ""} ${course.Instructor.last_name || ""}`.trim()
      : "") ||
    "Mentora Instructor";

  const rating = Number(course.rating ?? course.average_rating ?? 0);
  const reviewCount = Number(course.review_count ?? course.Ratings?.length ?? 0);
  const priceLabel = computeDisplayPrice(course);

  return (
    <Link
      href={`/courses/${course.id}`}
      className="group flex flex-col overflow-hidden rounded-[16px] border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_12px_28px_rgba(8,127,121,0.12)]"
    >
      {/* 16:9 Course Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-soft">
        {course.thumbnail_url && !imgFailed ? (
          <img
            src={course.thumbnail_url}
            alt={course.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-soft to-brand-tint/60 text-brand/70">
            <BookOpen className="size-8" />
            <span className="font-editorial-mono text-[12px]">
              {resolvedCategory}
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-6 p-4">
        <div className="flex flex-col gap-1">
          <span className="font-editorial-mono text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-brand">
            {resolvedCategory}
          </span>
          <h3 className="font-editorial-mono line-clamp-2 text-[16px] font-semibold leading-[22px] text-ink transition-colors group-hover:text-brand">
            {course.title}
          </h3>
          <p className="font-editorial-mono text-[14px] leading-[21px] text-ink-muted">
            {instructorName}
          </p>
        </div>

        {/* Bottom Rating & Price Row */}
        <div className="flex items-center justify-between border-t border-border pt-3">
          <div className="font-editorial-mono flex items-center gap-1.5 text-[12px] leading-[16px] tracking-[0.2px] text-amber-600 dark:text-amber-400">
            <Star className="size-4 fill-amber-500 text-amber-500 shrink-0" />
            {rating > 0 ? (
              <span>
                {rating.toFixed(1)}
                {reviewCount > 0 ? ` (${reviewCount.toLocaleString()})` : ""}
              </span>
            ) : (
              <span className="text-brand-cyan">New</span>
            )}
          </div>
          <span className="font-editorial-mono text-[16px] font-semibold leading-[22px] text-ink">
            {priceLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function EditorialCourseCatalog({
  initialCourses = [],
  initialCategories = [],
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [courses, setCourses] = useState(initialCourses);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(initialCourses.length === 0);

  useEffect(() => {
    let cancelled = false;
    async function hydrateIfNeeded() {
      try {
        if (initialCategories.length === 0) {
          const catRes = await getCategories();
          if (!cancelled && catRes?.data?.length) {
            setCategories(catRes.data);
          }
        }
        if (initialCourses.length === 0) {
          setLoading(true);
          const res = await searchCourses({ limit: 6, sortBy: "popularity" });
          if (!cancelled && res?.success) {
            setCourses(res.data.courses || []);
          }
        }
      } catch {
        // Keep graceful empty state
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    hydrateIfNeeded();
    return () => {
      cancelled = true;
    };
  }, [initialCategories.length, initialCourses.length]);

  const handleSelectCategory = useCallback(async (categoryId) => {
    setActiveCategory(categoryId);
    setLoading(true);
    try {
      const res = await searchCourses({
        categories: categoryId === "all" ? [] : [categoryId],
        limit: 6,
        sortBy: "popularity",
      });
      if (res?.success) {
        setCourses(res.data.courses || []);
      } else {
        setCourses([]);
      }
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const visibleTabs = categories.slice(0, 6);
  const categoryNameMap = new Map(
    categories.map((c) => [c.id || c._id, c.name])
  );

  return (
    <section
      id="courses-section"
      className="w-full border-y border-border bg-soft py-16"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex flex-col gap-1">
            <h2 className="font-editorial-serif text-[32px] font-semibold leading-[42px] tracking-[-0.25px] text-ink sm:text-[36px]">
              A broad selection of courses
            </h2>
            <p className="font-editorial-mono text-[14px] leading-[21px] text-ink-muted">
              Choose from structured classes updated every month by top
              instructors.
            </p>
          </div>

          <Link
            href="/courses"
            className="font-editorial-mono inline-flex items-center gap-1.5 text-[14px] font-semibold tracking-[0.1px] text-brand transition-colors hover:text-brand-hover hover:underline shrink-0"
          >
            <span>Browse all categories</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Course categories"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => handleSelectCategory("all")}
            className={`font-editorial-mono rounded-full px-4 py-2 text-[14px] font-semibold tracking-[0.1px] transition-colors cursor-pointer ${
              activeCategory === "all"
                ? "bg-brand text-brand-foreground border border-brand shadow-sm"
                : "bg-surface text-ink border border-border hover:border-brand hover:text-brand"
            }`}
          >
            All Topics
          </button>

          {visibleTabs.map((cat) => {
            const catId = cat.id || cat._id || cat.name;
            const isSelected = activeCategory === catId;
            return (
              <button
                key={catId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectCategory(catId)}
                className={`font-editorial-mono rounded-full px-4 py-2 text-[14px] font-semibold tracking-[0.1px] transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-brand text-brand-foreground border border-brand shadow-sm"
                    : "bg-surface text-ink border border-border hover:border-brand hover:text-brand"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* 3-Column Course Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[16px] border border-border bg-surface animate-pulse"
              >
                <div className="aspect-video w-full bg-brand-tint/40" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-20 rounded bg-brand-tint/50" />
                  <div className="h-5 w-4/5 rounded bg-brand-tint/50" />
                  <div className="h-4 w-1/3 rounded bg-brand-tint/40" />
                  <div className="mt-4 flex justify-between border-t border-border pt-3">
                    <div className="h-4 w-20 rounded bg-brand-tint/40" />
                    <div className="h-4 w-14 rounded bg-brand-tint/50" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <EditorialCourseCard
                key={course.id}
                course={course}
                categoryNameMap={categoryNameMap}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[20px] border border-border bg-surface px-6 py-14 text-center">
            <BookOpen className="mb-3 size-10 text-brand/60" />
            <h3 className="font-editorial-serif text-[24px] font-semibold text-ink">
              No courses in this topic yet
            </h3>
            <p className="font-editorial-mono mt-1 max-w-md text-[14px] text-ink-muted">
              Explore our full catalog or switch back to All Topics to see
              published courses.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {activeCategory !== "all" && (
                <button
                  type="button"
                  onClick={() => handleSelectCategory("all")}
                  className="font-editorial-mono rounded-full bg-brand px-5 py-2 text-[14px] font-semibold text-brand-foreground hover:bg-brand-hover cursor-pointer"
                >
                  Show All Topics
                </button>
              )}
              <Link
                href="/courses"
                className="font-editorial-mono rounded-full border border-border bg-surface px-5 py-2 text-[14px] font-semibold text-ink hover:border-brand hover:text-brand"
              >
                Explore Catalog
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
