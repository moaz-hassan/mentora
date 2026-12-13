"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification as deleteNotificationApi,
} from "@/lib/apiCalls/notifications/notifications.apiCall";
import { showNotification } from "@/components/notifications/NotificationToast";

export function useNotificationDropdown(user) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  const fetchUnreadCount = useCallback(async () => {
    const data = await getUnreadNotificationCount();
    if (data?.success) {
      setUnreadCount(data.data?.count || 0);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getNotifications(1, 10);
      if (data?.success) {
        setNotifications(data.data?.notifications || []);
        setUnreadCount(data.data?.unreadCount || 0);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    fetchUnreadCount();
    if (isOpen) {
      fetchNotifications();
    }
  }, [user?.id, isOpen, fetchUnreadCount, fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleNewNotification = (event) => {
      const notification = event.detail;
      setNotifications((prev) => [notification, ...prev.slice(0, 9)]);
      setUnreadCount((prev) => prev + 1);
      showNotification(notification);
    };
    window.addEventListener("new-notification", handleNewNotification);
    return () =>
      window.removeEventListener("new-notification", handleNewNotification);
  }, []);

  const markAsRead = useCallback(async (notificationId) => {
    const res = await markNotificationAsRead(notificationId);
    if (res?.success) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    const res = await markAllNotificationsAsRead();
    if (res?.success) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    }
  }, []);

  const deleteNotification = useCallback(
    async (notificationId) => {
      const res = await deleteNotificationApi(notificationId);
      if (res?.success) {
        const target = notifications.find((n) => n.id === notificationId);
        if (target && !target.is_read) {
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
        setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      }
    },
    [notifications]
  );

  const toggleOpen = useCallback(() => setIsOpen((v) => !v), []);
  const close = useCallback(() => setIsOpen(false), []);

  return {
    isOpen,
    toggleOpen,
    close,
    notifications,
    unreadCount,
    loading,
    dropdownRef,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}
