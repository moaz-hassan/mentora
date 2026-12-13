"use client";

import Link from "next/link";
import { ChevronLeft, MessageCircle, Loader2, Star } from "lucide-react";
import CertificateButton from "./CertificateButton";
import RatingModal from "@/components/modals/RatingModal";
import { useCourseHeaderActions } from "@/hooks/enrollments/useStudentEnrollments";

export default function CourseHeader({
  courseTitle,
  instructorName,
  progressPercentage = 0,
  courseId,
  chatMembership,
}) {
  const {
    joinLoading,
    showRatingModal,
    openRatingModal,
    closeRatingModal,
    handleJoinChat,
    handleRatingSuccess,
  } = useCourseHeaderActions({ courseId, chatMembership });

  const safePct = Math.min(100, Math.max(0, Math.round(progressPercentage)));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#304347] bg-[#0E171B] text-[#EDF6F4]">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Mentora Inverse Logo + Back + Course Title */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-[8px] bg-[#66D9C6] text-xs font-bold text-[#092D2C]">
              m⌁
            </span>
            <span className="hidden text-base font-bold tracking-tight text-white sm:inline">
              Mentora
            </span>
          </Link>

          <span className="h-5 w-px bg-[#304347]" />

          <Link
            href="/enrollments"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#ADBFBE] transition-colors hover:text-white"
          >
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Back to My Learning</span>
            <span className="sm:hidden">Back</span>
          </Link>

          <div className="hidden min-w-0 border-l border-[#304347] pl-4 md:block">
            <h1 className="max-w-md truncate text-sm font-semibold text-[#EDF6F4]">
              {courseTitle}
            </h1>
            {instructorName && (
              <p className="truncate text-[11px] text-[#ADBFBE]">
                {instructorName}
              </p>
            )}
          </div>
        </div>

        {/* Right: Live Progress Pill + Rate + Course Chat + Certificate */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="hidden items-center gap-2.5 lg:flex">
            <span className="text-xs font-semibold text-[#66D9C6]">
              {safePct}% complete
            </span>
            <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#304347]">
              <div
                className="h-full rounded-full bg-[#66D9C6] transition-all duration-300"
                style={{ width: `${safePct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={openRatingModal}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#304347] bg-[#162327] px-3 text-xs font-semibold text-amber-300 transition-colors hover:border-amber-300/40 hover:bg-[#1C2D31]"
          >
            <Star className="size-3.5 fill-current" />
            <span className="hidden md:inline">Rate</span>
          </button>

          <button
            type="button"
            onClick={handleJoinChat}
            disabled={joinLoading}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#304347] bg-[#1C2D31] px-3 text-xs font-semibold text-[#EDF6F4] transition-colors hover:border-[#66D9C6]/50 hover:text-[#66D9C6] disabled:opacity-50"
          >
            {joinLoading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <MessageCircle className="size-3.5 text-[#66D9C6]" />
            )}
            <span className="hidden sm:inline">
              {joinLoading
                ? "Joining..."
                : chatMembership?.isMember
                ? "Course Chat"
                : "Join Chat"}
            </span>
          </button>

          <CertificateButton
            courseId={courseId}
            completionPercentage={progressPercentage}
            className="hidden sm:flex"
          />
        </div>
      </div>

      <RatingModal
        isOpen={showRatingModal}
        onClose={closeRatingModal}
        courseId={courseId}
        courseName={courseTitle}
        onSubmitSuccess={handleRatingSuccess}
      />
    </header>
  );
}
