"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { getUserChatRooms } from "@/lib/apiCalls/chat/chat.apiCall";
import { deleteCourse } from "@/lib/apiCalls/courses/deleteCourse.apiCall";
import { getAllInstructorCourses } from "@/lib/apiCalls/instructor/getAllInstructorCourses.apiCall";
import { uploadImageToCloudinary } from "@/lib/apiCalls/cloudinary/uploadImageToCloudinary";
import forgotPassword from "@/lib/apiCalls/auth/forgotPassword.apiCall";
import {
  validateProfileUpdate,
  sanitizeProfileData,
} from "@/lib/validation/profileValidation";
import { useSettings } from "@/hooks/profile/useSettings";
import { useProfileSettings } from "@/hooks/profile";
import { useSocket } from "@/hooks/useSocket";
import useAuthStore from "@/store/authStore";
import {
  getJsonStorage,
  setJsonStorage,
  removeStorageItem,
} from "@/lib/utils/storage";

export function useInstructorChats() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const chatId = searchParams.get("chatId");

  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const { socket, isConnected } = useSocket();
  const { user } = useAuthStore();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await getUserChatRooms();
        if (!cancelled && response?.success) {
          setChats(response.data || []);
        }
      } catch {
        // Handled gracefully
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isConnected || !socket) return undefined;

    const handleMessage = (data) => {
      setChats((prevChats) =>
        prevChats.map((chat) => {
          if (chat.id !== data.roomId) return chat;
          const isCurrentChat = chatId === chat.id;
          return {
            ...chat,
            lastMessage: {
              content: data.message,
              createdAt: data.createdAt,
            },
            unreadCount:
              isCurrentChat || data.senderId === user?.id
                ? 0
                : (chat.unreadCount || 0) + 1,
          };
        })
      );
    };

    const handleMessagesRead = (data) => {
      if (data.userId === user?.id) {
        setChats((prevChats) =>
          prevChats.map((chat) =>
            chat.id === data.roomId ? { ...chat, unreadCount: 0 } : chat
          )
        );
      }
    };

    socket.on("message_received", handleMessage);
    socket.on("messages_read", handleMessagesRead);
    return () => {
      socket.off("message_received", handleMessage);
      socket.off("messages_read", handleMessagesRead);
    };
  }, [isConnected, socket, chatId, user?.id]);

  const filteredChats = useMemo(
    () =>
      chats.filter((chat) =>
        chat.name?.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [chats, searchQuery]
  );

  const handleChatClick = useCallback(
    (selectedChatId) => {
      router.push(`/dashboard/instructor/chats?chatId=${selectedChatId}`);
    },
    [router]
  );

  const handleBackClick = useCallback(() => {
    router.push("/dashboard/instructor/chats");
  }, [router]);

  return {
    chatId,
    chats,
    loading,
    searchQuery,
    setSearchQuery,
    filteredChats,
    handleChatClick,
    handleBackClick,
  };
}

export function useInstructorCourseDelete(refetch) {
  return useCallback(
    async (courseId) => {
      try {
        await deleteCourse(courseId);
        toast.success("Course deleted successfully");
        if (refetch) {
          refetch();
        } else {
          window.location.reload();
        }
      } catch (error) {
        toast.error(error?.message || "Failed to delete course");
        throw error;
      }
    },
    [refetch]
  );
}

export function useInstructorPendingReviews() {
  const [pendingCourses, setPendingCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPendingCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllInstructorCourses();
      const allCourses = response?.data || [];
      const pending = allCourses.filter(
        (course) =>
          course.status === "pending" ||
          course.status === "pending_review" ||
          course.status === "under_review"
      );
      setPendingCourses(pending);
    } catch {
      setError("Failed to load pending courses. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingCourses();
  }, [fetchPendingCourses]);

  return { pendingCourses, loading, error, fetchPendingCourses };
}

export function useInstructorSettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const settings = useSettings();
  const { isSaving, updateProfile: saveProfile } = useProfileSettings();

  const handleAvatarUpload = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image size must be less than 2MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }

      const loadingToast = toast.loading("Uploading avatar...");
      try {
        const result = await uploadImageToCloudinary(file, () => {});
        if (result?.secure_url) {
          settings.updateAvatar(result.secure_url);
          toast.dismiss(loadingToast);
          toast.loading("Saving to database...");
          await saveProfile({ avatar_url: result.secure_url });
          toast.dismiss();
          toast.success("Avatar updated successfully!");
        }
      } catch (error) {
        toast.dismiss();
        toast.error("Failed to upload avatar: " + (error?.message || "Error"));
      }
    },
    [saveProfile, settings]
  );

  const handleSaveProfile = useCallback(async () => {
    const combinedData = {
      first_name: settings.userData.first_name,
      last_name: settings.userData.last_name,
      bio: settings.profileData.bio,
      headline: settings.profileData.headline,
      avatar_url: settings.profileData.avatar_url,
      social_links: settings.profileData.social_links,
    };

    const validation = validateProfileUpdate(combinedData);
    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      if (typeof firstError === "object") {
        toast.error(Object.values(firstError)[0]);
      } else {
        toast.error(firstError);
      }
      return;
    }

    const updateData = sanitizeProfileData(combinedData);
    if (Object.keys(updateData).length === 0) {
      toast.info("No changes to save");
      return;
    }

    await saveProfile(updateData);
  }, [saveProfile, settings.profileData, settings.userData]);

  return {
    activeTab,
    setActiveTab,
    isSaving,
    handleAvatarUpload,
    handleSaveProfile,
    ...settings,
  };
}

export function useInstructorSecurityTab(user) {
  const [saving, setSaving] = useState(false);

  const handlePasswordReset = useCallback(async () => {
    if (!user?.email) return;
    setSaving(true);
    try {
      const response = await forgotPassword(user.email);
      if (response?.success) {
        toast.success("Password reset link sent to your email!");
      }
    } catch (error) {
      toast.error(
        error?.message || "Failed to send reset link. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }, [user?.email]);

  return { saving, handlePasswordReset };
}

const RECENT_SEARCHES_KEY = "recentSearches";

export function useInstructorSearch(searchableItems) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [results, setResults] = useState({
    pages: [],
    courses: [],
    actions: [],
    help: [],
  });
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    const saved = getJsonStorage(RECENT_SEARCHES_KEY, []);
    if (Array.isArray(saved)) setRecentSearches(saved);
  }, []);

  useEffect(() => {
    if (!searchQuery) {
      setResults({ pages: [], courses: [], actions: [], help: [] });
      return;
    }
    setLoading(true);
    const q = searchQuery.toLowerCase();
    const match = (item) =>
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.keywords.some((k) => k.includes(q));

    setResults({
      pages: searchableItems.pages.filter(match),
      actions: searchableItems.actions.filter(match),
      help: searchableItems.help.filter(match),
      courses: [],
    });
    setLoading(false);
  }, [searchQuery, searchableItems]);

  const saveRecentSearch = useCallback((query) => {
    setRecentSearches((prev) => {
      const updated = [query, ...prev.filter((s) => s !== query)].slice(0, 5);
      setJsonStorage(RECENT_SEARCHES_KEY, updated);
      return updated;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    removeStorageItem(RECENT_SEARCHES_KEY);
  }, []);

  const handleSearch = useCallback(
    (e) => {
      e.preventDefault();
      if (searchQuery.trim()) {
        saveRecentSearch(searchQuery);
        router.push(
          `/dashboard/instructor/search?q=${encodeURIComponent(searchQuery)}`
        );
      }
    },
    [router, saveRecentSearch, searchQuery]
  );

  const totalResults =
    results.pages.length +
    results.actions.length +
    results.help.length +
    results.courses.length;

  return {
    router,
    searchQuery,
    setSearchQuery,
    results,
    loading,
    recentSearches,
    handleSearch,
    saveRecentSearch,
    clearRecentSearches,
    totalResults,
  };
}
