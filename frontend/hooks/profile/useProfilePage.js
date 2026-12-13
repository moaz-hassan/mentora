"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import useAuthStore from "@/store/authStore";
import { useSettings } from "@/hooks/profile/useSettings";
import { useChats } from "@/hooks/chat/useChats";
import getUserEnrollments from "@/lib/apiCalls/enrollments/enrollments.apiCall";
import { becomeInstructor } from "@/lib/apiCalls/users/becomeInstructor.apiCall";
import {
  filterEnrollments,
  getFilterCounts,
} from "@/components/pages/profile/learning/CourseFilters";
import { getInitials } from "@/lib/utils/formatters";
import Cookies from "js-cookie";

export const PROFILE_VALID_TABS = [
  "profile",
  "my-learning",
  "account-settings",
  "payment-methods",
];

export function useProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated } = useAuthStore();

  const tabFromUrl = searchParams.get("tab");
  const initialTab = PROFILE_VALID_TABS.includes(tabFromUrl)
    ? tabFromUrl
    : "profile";

  const [activeTab, setActiveTab] = useState(initialTab);
  const [enrollmentCount, setEnrollmentCount] = useState(0);
  const [certificateCount, setCertificateCount] = useState(0);
  const [watchHours, setWatchHours] = useState(0);

  const settings = useSettings();
  const { chatRooms, loading: chatsLoading } = useChats();

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && PROFILE_VALID_TABS.includes(tab) && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams, activeTab]);

  const handleTabChange = useCallback(
    (newTab) => {
      setActiveTab(newTab);
      const url = new URL(window.location.href);
      url.searchParams.set("tab", newTab);
      router.push(url.pathname + url.search, { scroll: false });
    },
    [router]
  );

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await getUserEnrollments();
        if (!cancelled && response?.success) {
          const enrollments = response.data || [];
          setEnrollmentCount(enrollments.length);
          const completed = enrollments.filter(
            (e) =>
              e.progress === 100 ||
              e.progress?.completionPercentage === 100 ||
              e.completed_at
          );
          setCertificateCount(completed.length);
          const totalSecs = enrollments.reduce(
            (acc, e) => acc + Number(e.progress?.totalWatchTime || 0),
            0
          );
          setWatchHours(Math.round(totalSecs / 3600));
        }
      } catch {
        // Non-blocking
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (user?.role === "admin") {
      router.push("/dashboard/admin");
    } else if (user?.role === "instructor") {
      router.push("/dashboard/instructor");
    }
  }, [isAuthenticated, user, router]);

  const fullName =
    `${settings.userData?.first_name || ""} ${
      settings.userData?.last_name || ""
    }`.trim() || "Mentora Learner";

  const initials = getInitials(fullName, "ML");
  const canRender = isAuthenticated && (!user?.role || user.role === "student");

  return {
    canRender,
    activeTab,
    handleTabChange,
    enrollmentCount,
    certificateCount,
    watchHours,
    fullName,
    initials,
    chatRooms,
    chatsLoading,
    ...settings,
  };
}

export function useMyLearningTab() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchEnrollments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getUserEnrollments();
      if (response?.success) {
        setEnrollments(response.data || []);
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  const filteredEnrollments = useMemo(
    () =>
      filterEnrollments(enrollments, activeFilter).filter((enrollment) => {
        if (!searchQuery.trim()) return true;
        const query = searchQuery.toLowerCase();
        return (
          enrollment.Course?.title?.toLowerCase().includes(query) ||
          enrollment.Course?.Instructor?.first_name
            ?.toLowerCase()
            .includes(query) ||
          enrollment.Course?.Instructor?.last_name?.toLowerCase().includes(query)
        );
      }),
    [enrollments, activeFilter, searchQuery]
  );

  const counts = useMemo(() => getFilterCounts(enrollments), [enrollments]);

  return {
    loading,
    activeFilter,
    setActiveFilter,
    searchQuery,
    setSearchQuery,
    filteredEnrollments,
    counts,
  };
}

export function useBecomeInstructor() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleBecomeInstructor = useCallback(async () => {
    setLoading(true);
    try {
      const response = await becomeInstructor();
      if (response?.success) {
        setSuccess(true);
        toast.success(response.message);

        try {
          const userData = JSON.parse(Cookies.get("user") || "{}");
          userData.role = "instructor";
          Cookies.set("user", JSON.stringify(userData));
        } catch {
          // Non-critical cookie sync
        }

        setTimeout(() => {
          router.push("/dashboard/instructor");
        }, 1800);
      } else {
        toast.error(response?.message || "Failed to become instructor");
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  return { loading, success, handleBecomeInstructor };
}
