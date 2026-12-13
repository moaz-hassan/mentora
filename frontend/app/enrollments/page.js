"use client";

import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, BookOpen, Award, Clock, ChevronRight, Home, ArrowRight } from "lucide-react";
import EnrollmentCard from "@/components/pages/enrollments/EnrollmentCard";
import ViewToggle from "@/components/pages/enrollments/ViewToggle";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyEnrollments } from "@/hooks/enrollments/useStudentEnrollments";

export default function EnrollmentsPage() {
  const {
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    filter,
    setFilter,
    statusTab,
    setStatusTab,
    enrollments,
    loading,
    completedCount,
    inProgressCount,
    filteredEnrollments,
  } = useMyEnrollments();

  return (
    <div className="flex flex-col bg-canvas text-ink">

      {/* Editorial Header Band */}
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
            <span className="text-ink">My Learning</span>
          </nav>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                STUDENT WORKSPACE · MY LEARNING
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Continue Your Courses
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                Pick up right where you left off across your enrolled learning tracks.
              </p>
            </div>

            {/* Quick Progress Counters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-[14px] border border-border bg-soft px-4 py-2.5">
                <BookOpen className="size-4 text-brand" />
                <div>
                  <p className="text-base font-semibold leading-none text-ink">
                    {enrollments.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">Enrolled</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-[14px] border border-border bg-soft px-4 py-2.5">
                <Clock className="size-4 text-brand" />
                <div>
                  <p className="text-base font-semibold leading-none text-ink">
                    {inProgressCount}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">In Progress</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-[14px] border border-border bg-soft px-4 py-2.5">
                <Award className="size-4 text-brand" />
                <div>
                  <p className="text-base font-semibold leading-none text-ink">
                    {completedCount}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">Completed</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Filter Tabs + Search + Sort + ViewToggle */}
        <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `All (${enrollments.length})` },
              { id: "in-progress", label: `In Progress (${inProgressCount})` },
              { id: "completed", label: `Completed (${completedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={`cursor-pointer rounded-[12px] px-4 py-2 text-sm font-semibold transition-colors ${
                  statusTab === tab.id
                    ? "bg-brand text-white dark:text-[#092D2C]"
                    : "border border-border bg-surface text-ink-muted hover:border-brand/40 hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                placeholder="Search my courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-[12px] border border-border bg-surface pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>

            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="h-10 w-[180px] rounded-[12px] border-border bg-surface text-sm font-medium text-ink">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Recently Accessed</SelectItem>
                <SelectItem value="title">Title (A–Z)</SelectItem>
              </SelectContent>
            </Select>

            <ViewToggle viewMode={viewMode} setViewMode={setViewMode} />
          </div>
        </div>

        {/* Courses Grid / List */}
        {loading ? (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
                : "space-y-4"
            }
          >
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-[20px] border border-border bg-surface p-4"
              >
                <Skeleton className="mb-4 h-44 w-full rounded-[12px] bg-soft" />
                <Skeleton className="mb-2 h-5 w-3/4 bg-soft" />
                <Skeleton className="h-4 w-1/2 bg-soft" />
              </div>
            ))}
          </div>
        ) : filteredEnrollments.length > 0 ? (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
                : "space-y-4"
            }
          >
            {filteredEnrollments.map((enrollment) => (
              <EnrollmentCard
                key={enrollment.id}
                enrollment={enrollment}
                viewMode={viewMode}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[20px] border border-border bg-surface p-12 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-tint text-brand">
              <BookOpen className="size-6" />
            </div>
            <h2 className="mb-2 text-lg font-semibold text-ink">
              No enrolled courses found
            </h2>
            <p className="mx-auto mb-6 max-w-md text-sm text-ink-muted">
              {searchQuery
                ? `No courses matched "${searchQuery}".`
                : "Explore the catalog to start your first structured learning track."}
            </p>
            <Link
              href="/courses"
              className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
            >
              Explore Course Catalog
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </main>

    </div>
  );
}
