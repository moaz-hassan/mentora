"use client";

import Link from "next/link";
import { Users, DollarSign, BookOpen, Star } from "lucide-react";
import {
  StatsCard,
  OverviewHeader,
  AlertsSection,
  RecentCoursesSection,
  QuickActionsSection,
} from "@/components/instructor/overview";
import { useInstructorOverview } from "@/hooks/course";
import EnrollmentChart from "@/components/charts/EnrollmentChart";
import RevenueChart from "@/components/charts/RevenueChart";

export default function InstructorOverviewPage() {
  const {
    stats,
    recentCourses,
    enrollmentData,
    revenueData,
    loading,
    error,
    refetch,
  } = useInstructorOverview();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const statCards = [
    {
      name: "Total Students",
      value: stats.totalStudents.toLocaleString(),
      icon: Users,
      change: "Across all courses",
      changeType: "neutral",
      href: "/dashboard/instructor/analytics",
    },
    {
      name: "Total Earnings",
      value: formatCurrency(stats.totalEarnings),
      icon: DollarSign,
      change: "All-time net",
      changeType: "positive",
      href: "/dashboard/instructor/earnings",
    },
    {
      name: "Total Courses",
      value: stats.totalCourses.toLocaleString(),
      icon: BookOpen,
      change: `${stats.pendingReviews} pending review`,
      changeType: stats.pendingReviews > 0 ? "warning" : "neutral",
      href: "/dashboard/instructor/courses",
    },
    {
      name: "Average Rating",
      value: stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)} ★` : "N/A",
      icon: Star,
      change: "Student ratings",
      changeType: "positive",
      href: "/dashboard/instructor/analytics",
    },
  ];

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
            onClick={refetch}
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
      <OverviewHeader />

      <AlertsSection stats={stats} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <StatsCard key={stat.name} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[20px] border border-border bg-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Enrollment Trend
              </h2>
              <p className="text-xs text-ink-muted">Last 30 days</p>
            </div>
            <Link
              href="/dashboard/instructor/analytics"
              className="text-xs font-semibold text-brand hover:underline"
            >
              View Details →
            </Link>
          </div>
          <EnrollmentChart data={enrollmentData} />
        </div>

        <div className="rounded-[20px] border border-border bg-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">Revenue Trend</h2>
              <p className="text-xs text-ink-muted">Last 6 months</p>
            </div>
            <Link
              href="/dashboard/instructor/earnings"
              className="text-xs font-semibold text-brand hover:underline"
            >
              View Details →
            </Link>
          </div>
          <RevenueChart data={revenueData} formatCurrency={formatCurrency} />
        </div>
      </div>

      <RecentCoursesSection courses={recentCourses} />
      <QuickActionsSection />
    </div>
  );
}
