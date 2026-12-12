"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  RefreshCw,
} from "lucide-react";
import { getAllInstructorCourses } from "@/lib/apiCalls/instructor/getAllInstructorCourses.apiCall";

export default function PendingReviewsPage() {
  const [pendingCourses, setPendingCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPendingCourses();
  }, []);

  const fetchPendingCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllInstructorCourses();
      const allCourses = response.data || [];
      const pending = allCourses.filter(
        (course) =>
          course.status === "pending" ||
          course.status === "pending_review" ||
          course.status === "under_review"
      );
      setPendingCourses(pending);
    } catch (err) {
      console.error("Error fetching pending courses:", err);
      setError("Failed to load pending courses. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    if (status === "under_review") {
      return {
        icon: AlertCircle,
        pillClass: "bg-brand-tint text-brand",
        label: "Under Review",
        description: "An admin reviewer is actively inspecting your course.",
      };
    }
    return {
      icon: Clock,
      pillClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
      label: "Pending Review",
      description: "Your course is queued for editorial & technical review.",
    };
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-2 border-border border-t-brand" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-[20px] border border-brand-danger/30 bg-brand-danger/10 p-6 text-center">
          <p className="mb-4 font-medium text-brand-danger">{error}</p>
          <button
            onClick={fetchPendingCourses}
            className="rounded-[12px] bg-brand px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            APPROVAL & QUALITY WORKFLOW
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">
            Pending Reviews
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track submitted courses and chapter updates awaiting admin approval.
          </p>
        </div>
        <button
          onClick={fetchPendingCourses}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[12px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
        >
          <RefreshCw className="size-4 text-brand" />
          Refresh
        </button>
      </div>

      {/* Info Banner */}
      <div className="flex items-start gap-3 rounded-[16px] border border-brand/25 bg-brand-tint px-5 py-4">
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-brand" />
        <div className="text-sm">
          <p className="font-semibold text-ink">Quality Review Process</p>
          <p className="mt-0.5 text-ink-muted">
            Courses pass automated Gemini AI quality checks before editorial
            approval. You&apos;ll receive a notification as soon as your track
            is published.
          </p>
        </div>
      </div>

      {pendingCourses.length === 0 ? (
        <div className="rounded-[20px] border border-border bg-surface p-12 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-tint text-brand">
            <CheckCircle className="size-7" />
          </div>
          <h2 className="mb-2 text-lg font-semibold text-ink">
            No Courses Pending Review
          </h2>
          <p className="mb-6 text-sm text-ink-muted">
            All of your submitted courses have been reviewed. Ready to build
            your next track?
          </p>
          <Link
            href="/dashboard/instructor/create-course"
            className="inline-flex h-11 items-center rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover dark:text-[#092D2C]"
          >
            Create New Course
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              { label: "Total Pending", val: pendingCourses.length, icon: Clock },
              {
                label: "Under Review",
                val: pendingCourses.filter((c) => c.status === "under_review").length,
                icon: AlertCircle,
              },
              {
                label: "In Queue",
                val: pendingCourses.filter(
                  (c) => c.status === "pending" || c.status === "pending_review"
                ).length,
                icon: FileText,
              },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="flex items-center justify-between rounded-[20px] border border-border bg-surface p-5"
                >
                  <div>
                    <p className="text-xs font-semibold text-ink-muted">
                      {s.label}
                    </p>
                    <p className="mt-2 text-3xl font-semibold text-ink">
                      {s.val}
                    </p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-[12px] bg-brand-tint text-brand">
                    <Icon className="size-5" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            {pendingCourses.map((course) => {
              const cfg = getStatusConfig(course.status);
              const StatusIcon = cfg.icon;
              return (
                <div
                  key={course.id}
                  className="rounded-[20px] border border-border bg-surface p-6 transition-all hover:border-brand/40"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <img
                      src={
                        course.thumbnail_url ||
                        "https://via.placeholder.com/300x169"
                      }
                      alt={course.title}
                      className="h-28 w-full shrink-0 rounded-[12px] object-cover sm:w-48"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-semibold text-ink">
                            {course.title}
                          </h3>
                          {course.subtitle && (
                            <p className="text-sm text-ink-muted">
                              {course.subtitle}
                            </p>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cfg.pillClass}`}
                        >
                          <StatusIcon className="size-3.5" />
                          {cfg.label}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-4 rounded-[12px] bg-soft p-3.5 text-xs sm:grid-cols-4">
                        <div>
                          <p className="text-ink-muted">Category</p>
                          <p className="mt-0.5 font-semibold text-ink">
                            {course.Category?.name || "General"}
                          </p>
                        </div>
                        <div>
                          <p className="text-ink-muted">Level</p>
                          <p className="mt-0.5 font-semibold capitalize text-ink">
                            {course.level || "All Levels"}
                          </p>
                        </div>
                        <div>
                          <p className="text-ink-muted">Price</p>
                          <p className="mt-0.5 font-semibold text-ink">
                            ${course.price || "0"}
                          </p>
                        </div>
                        <div>
                          <p className="text-ink-muted">Submitted</p>
                          <p className="mt-0.5 font-semibold text-ink">
                            {formatDate(course.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
