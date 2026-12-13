"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { format } from "date-fns";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "@/lib/apiCalls/notifications/notifications.apiCall";

export function useNotificationCenter({ pageSize = 20, pollMs = 0 } = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState("all");
  const dropdownRef = useRef(null);

  const fetchNotifications = useCallback(
    async (pageNum = 1, append = false) => {
      setIsLoading(true);
      try {
        const response = await getNotifications(pageNum, pageSize);
        if (response?.success) {
          const items = response.data?.notifications || [];
          setNotifications((prev) => (append ? [...prev, ...items] : items));
          setUnreadCount(response.data?.unreadCount || 0);
          setHasMore(items.length === pageSize);
        }
      } catch {
        // Handled gracefully
      } finally {
        setIsLoading(false);
      }
    },
    [pageSize]
  );

  useEffect(() => {
    fetchNotifications();
    if (!pollMs) return undefined;
    const interval = setInterval(() => fetchNotifications(), pollMs);
    return () => clearInterval(interval);
  }, [fetchNotifications, pollMs]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = useCallback(async (id) => {
    const res = await markNotificationAsRead(id);
    if (res?.success) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  }, []);

  const handleMarkAllAsRead = useCallback(async () => {
    const res = await markAllNotificationsAsRead();
    if (res?.success) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    }
  }, []);

  const handleDelete = useCallback(
    async (id) => {
      const target = notifications.find((n) => n.id === id);
      const res = await deleteNotification(id);
      if (res?.success) {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        if (!target?.is_read) {
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
      }
    },
    [notifications]
  );

  const loadMore = useCallback(() => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchNotifications(nextPage, true);
  }, [fetchNotifications, page]);

  const filteredNotifications = useMemo(
    () =>
      notifications.filter((n) => {
        if (filter === "unread") return !n.is_read;
        if (filter === "read") return n.is_read;
        return true;
      }),
    [filter, notifications]
  );

  const groupedNotifications = useMemo(
    () =>
      filteredNotifications.reduce((groups, notification) => {
        const dateKey = format(new Date(notification.created_at), "yyyy-MM-dd");
        if (!groups[dateKey]) groups[dateKey] = [];
        groups[dateKey].push(notification);
        return groups;
      }, {}),
    [filteredNotifications]
  );

  return {
    isOpen,
    setIsOpen,
    dropdownRef,
    notifications,
    unreadCount,
    isLoading,
    hasMore,
    filter,
    setFilter,
    filteredNotifications,
    groupedNotifications,
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleDelete,
    loadMore,
  };
}
