"use client";

import {
  SettingsHeader,
  SettingsTabs,
  ProfileTab,
  SocialLinksTab,
  SecurityTab,
} from "@/components/instructor/settings";
import { useInstructorSettingsPage } from "@/hooks/instructor/useInstructorStudio";

export default function InstructorSettingsPage() {
  const {
    activeTab,
    setActiveTab,
    loading,
    userData,
    profileData,
    isSaving,
    handleUserChange,
    handleProfileChange,
    handleSocialLinkChange,
    handleAvatarUpload,
    handleSaveProfile,
  } = useInstructorSettingsPage();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <SettingsHeader />
      <SettingsTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === "profile" && (
        <ProfileTab
          userData={userData}
          profileData={profileData}
          saving={isSaving}
          onUserChange={handleUserChange}
          onProfileChange={handleProfileChange}
          onAvatarUpload={handleAvatarUpload}
          onSave={handleSaveProfile}
        />
      )}

      {activeTab === "social" && (
        <SocialLinksTab
          socialLinks={profileData.social_links}
          saving={isSaving}
          onSocialLinkChange={handleSocialLinkChange}
          onSave={handleSaveProfile}
        />
      )}

      {activeTab === "security" && <SecurityTab user={userData} />}
    </div>
  );
}
