"use client";

import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import Link from "next/link";
import { useNotificationCenter } from "@/hooks/notifications/useNotificationCenter";

const TYPE_LABELS = {
  course_update: "Course Update",
  enrollment: "Enrollment",
  certificate: "Certificate",
  message: "Message",
  payment: "Payment",
  announcement: "Announcement",
};

const getTypeLabel = (type) => TYPE_LABELS[type] || "Alert";

export default function NotificationsPage() {
  const {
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
  } = useNotificationCenter({ pageSize: 20 });

  const getDateLabel = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (format(date, "yyyy-MM-dd") === format(today, "yyyy-MM-dd"))
      return "Today";
    if (format(date, "yyyy-MM-dd") === format(yesterday, "yyyy-MM-dd"))
      return "Yesterday";
    return format(date, "MMMM d, yyyy");
  };

  return (
    <div className="flex flex-col bg-canvas text-ink">

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/"
              className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand transition-colors hover:text-brand-hover"
            >
              <ArrowLeft className="size-3.5" />
              Back to home
            </Link>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
              ACTIVITY & ALERTS
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-ink">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {unreadCount > 0
                ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
                : "You're all caught up!"}
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[12px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
            >
              <CheckCheck className="size-4 text-brand" />
              Mark all as read
            </button>
          )}
        </div>

        {/* Pill Filter Tabs */}
        <div className="mb-7 flex flex-wrap items-center gap-2">
          {["all", "unread", "read"].map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-[12px] px-4 py-2 text-sm font-semibold capitalize transition-colors ${
                  active
                    ? "bg-brand text-white dark:text-[#092D2C]"
                    : "border border-border bg-surface text-ink-muted hover:border-brand/40 hover:text-ink"
                }`}
              >
                <span>{f}</span>
                {f === "unread" && unreadCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      active
                        ? "bg-white/20 text-white dark:text-[#092D2C]"
                        : "bg-brand-tint text-brand"
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Feed */}
        {isLoading && notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="mb-3 size-8 animate-spin text-brand" />
            <p className="text-sm text-ink-muted">Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="rounded-[20px] border border-border bg-surface p-12 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-tint text-brand">
              <Bell className="size-6" />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-ink">
              {filter === "unread"
                ? "No unread notifications"
                : "No notifications yet"}
            </h3>
            <p className="mx-auto max-w-sm text-sm text-ink-muted">
              {filter === "unread"
                ? "You're all caught up! Check back later for course updates and messages."
                : "Course announcements, quiz grades, and certificate alerts will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-7">
            {Object.entries(groupedNotifications).map(([date, items]) => (
              <div key={date}>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {getDateLabel(date)}
                </h2>
                <div className="space-y-3">
                  {items.map((notification) => (
                    <div
                      key={notification.id}
                      className={`group flex items-start justify-between gap-4 rounded-[16px] border p-4 transition-all ${
                        !notification.is_read
                          ? "border-brand/35 bg-brand-tint/40"
                          : "border-border bg-surface hover:border-brand/30"
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3.5">
                        <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-brand-tint text-brand">
                          <Bell className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                              {getTypeLabel(notification.type)}
                            </span>
                            {!notification.is_read && (
                              <span className="size-2 rounded-full bg-brand" />
                            )}
                            <span className="text-xs text-ink-muted">
                              {formatDistanceToNow(
                                new Date(notification.created_at),
                                { addSuffix: true }
                              )}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-ink">
                            {notification.title}
                          </p>
                          <p className="mt-0.5 text-sm text-ink-muted">
                            {notification.message}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {!notification.is_read && (
                          <button
                            type="button"
                            onClick={() => handleMarkAsRead(notification.id)}
                            title="Mark as read"
                            className="flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-ink-muted transition-colors hover:bg-soft hover:text-brand"
                          >
                            <Check className="size-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(notification.id)}
                          title="Delete"
                          className="flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-ink-muted transition-colors hover:bg-brand-danger/10 hover:text-brand-danger"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {hasMore && (
              <button
                type="button"
                onClick={loadMore}
                disabled={isLoading}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-border bg-surface text-sm font-semibold text-ink transition-colors hover:border-brand/50 disabled:opacity-50"
              >
                {isLoading && <Loader2 className="size-4 animate-spin" />}
                Load more notifications
              </button>
            )}
          </div>
        )}
      </main>

    </div>
  );
}
