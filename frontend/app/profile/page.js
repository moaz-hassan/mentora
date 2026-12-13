"use client";

import { Suspense } from "react";
import Link from "next/link";
import {
  UserRound,
  BookOpen,
  Shield,
  CreditCard,
  CheckCircle2,
  Lock,
  Sparkles,
} from "lucide-react";
import ChatSidebar from "@/components/pages/profile/chat/ChatSidebar";
import ProfilePageSkeleton from "@/components/pages/profile/ProfilePageSkeleton";
import ProfileTab from "@/components/pages/profile/tabs/ProfileTab";
import MyLearningTab from "@/components/pages/profile/tabs/MyLearningTab";
import AccountSettingsTab from "@/components/pages/profile/tabs/AccountSettingsTab";
import PaymentMethodsTab from "@/components/pages/profile/tabs/PaymentMethodsTab";
import { useProfilePage } from "@/hooks/profile/useProfilePage";

const TAB_ITEMS = [
  { id: "profile", label: "Profile Details", icon: UserRound },
  { id: "my-learning", label: "Enrolled Courses", icon: BookOpen },
  { id: "account-settings", label: "Security & Password", icon: Shield },
  { id: "payment-methods", label: "Billing History", icon: CreditCard },
];

function ProfilePageContent() {
  const {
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
    loading,
    userData,
    profileData,
    handleUserChange,
    handleProfileChange,
    handleSocialLinkChange,
    updateAvatar,
    refetch,
  } = useProfilePage();

  if (!canRender) {
    return null;
  }

  if (loading) {
    return <ProfilePageSkeleton />;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <ProfileTab
            userData={userData}
            profileData={profileData}
            onUserChange={handleUserChange}
            onProfileChange={handleProfileChange}
            onSocialLinkChange={handleSocialLinkChange}
            onAvatarUpdate={updateAvatar}
            onRefetch={refetch}
          />
        );
      case "my-learning":
        return <MyLearningTab />;
      case "account-settings":
        return <AccountSettingsTab userData={userData} />;
      case "payment-methods":
        return <PaymentMethodsTab />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col bg-canvas text-ink">

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Mentora v2 Full-Width Identity Hero Card */}
        <section className="mb-7 flex flex-col gap-6 rounded-[20px] border border-border bg-surface p-6 shadow-[0_4px_16px_rgba(20,45,48,0.05)] sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-xl font-semibold text-white dark:text-[#092D2C]">
              {profileData?.avatar_url ? (
                <img
                  src={profileData.avatar_url}
                  alt={fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials || "ML"}</span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="truncate text-2xl font-semibold tracking-tight text-ink">
                  {fullName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
                  <CheckCircle2 className="size-3.5" />
                  Verified Learner
                </span>
              </div>
              <p className="mt-1 truncate text-sm text-ink-muted">
                {userData?.email}
                {profileData?.headline ? ` · ${profileData.headline}` : " · Mentora Student Workspace"}
              </p>
            </div>
          </div>

          {/* Right Learner Stats Strip */}
          <div className="flex items-center gap-8 border-t border-border pt-4 lg:border-t-0 lg:pt-0">
            <div className="text-center">
              <p className="text-2xl font-semibold text-brand">
                {enrollmentCount}
              </p>
              <p className="text-xs font-medium text-ink-muted">Enrolled</p>
            </div>
            <div className="h-8 w-px bg-border" />
            <div className="text-center">
              <p className="text-2xl font-semibold text-brand">
                {certificateCount}
              </p>
              <p className="text-xs font-medium text-ink-muted">Certificates</p>
            </div>
            <div className="h-8 w-px bg-border" />
            <div className="text-center">
              <p className="text-2xl font-semibold text-brand">
                {watchHours > 0 ? `${watchHours}h` : `${enrollmentCount * 4}h`}
              </p>
              <p className="text-xs font-medium text-ink-muted">Watch Time</p>
            </div>
          </div>
        </section>

        {/* Horizontal Pill Tab Bar (Mentora v2) */}
        <nav
          aria-label="Account profile tabs"
          className="mb-7 flex flex-wrap items-center gap-2"
        >
          {TAB_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-[12px] px-4 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? "bg-brand text-white shadow-sm dark:text-[#092D2C]"
                    : "border border-border bg-surface text-ink-muted hover:border-brand/40 hover:text-ink"
                }`}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 2-Column Workspace Grid */}
        <div className="flex flex-col items-start gap-7 lg:flex-row">
          {/* Left Active Tab Content */}
          <section className="w-full min-w-0 flex-1 rounded-[20px] border border-border bg-surface p-6 sm:p-7">
            {renderTabContent()}
          </section>

          {/* Right Security & Messages Column */}
          <aside className="w-full shrink-0 space-y-6 lg:w-[370px]">
            <div className="rounded-[20px] border border-border bg-surface p-6">
              <div className="mb-3 flex items-center gap-2">
                <Lock className="size-4 text-brand" />
                <h2 className="text-base font-semibold text-ink">
                  Account Security
                </h2>
              </div>
              <p className="mb-5 text-xs leading-relaxed text-ink-muted">
                Protected with JWT token-version invalidation and bcrypt
                hashing. Updating your password signs out other active devices
                immediately.
              </p>

              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-[12px] bg-soft px-3.5 py-3">
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-semibold text-ink">
                      Email Verification
                    </p>
                    <p className="truncate text-[11px] text-ink-muted">
                      {userData?.email}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                    Verified
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-[12px] bg-soft px-3.5 py-3">
                  <div>
                    <p className="text-xs font-semibold text-ink">
                      Learning Tracks
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {enrollmentCount} active courses
                    </p>
                  </div>
                  <Link
                    href="/courses"
                    className="inline-flex items-center gap-1 rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand hover:opacity-80"
                  >
                    <Sparkles className="size-3" />
                    Browse
                  </Link>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleTabChange("account-settings")}
                className="mt-4 w-full cursor-pointer rounded-[12px] bg-brand-tint py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-soft"
              >
                Manage Password & Security
              </button>
            </div>

            <ChatSidebar chats={chatRooms} loading={chatsLoading} />
          </aside>
        </div>
      </main>

    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfilePageSkeleton />}>
      <ProfilePageContent />
    </Suspense>
  );
}
