"use client"
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Play,
  PlayCircle,
  FileText,
  Infinity,
  Smartphone,
  Award,
} from "lucide-react";
import { formatPrice, formatDuration } from "@/lib/utils/courseUtils";
import { toast } from "sonner";

import CourseChatCard from "./CourseChatCard";
import GiftCourseModal from "@/components/modals/GiftCourseModal";
import CourseActionButtons from "./CourseActionButtons";

export default function CourseSidebar({
  course,
  activeDiscount,
  totalDuration,
  openPreviewModal,
  isEnrolled,
  onEnroll,
  onEnrollSuccess,
}) {
  const router = useRouter();
  const [giftModalOpen, setGiftModalOpen] = useState(false);

  const handleEnroll = (e) => {
    e?.preventDefault();
    e?.stopPropagation();

    if (isEnrolled) {
      router.push(`/enrollments`);
      return;
    }
    if (onEnroll) {
      onEnroll();
      return;
    }
    router.push(`/courses/${course.id}/enroll`);
  };

  const handleIntroClick = () => {
    if (!course.intro_video_public_id) return;
    const introLesson = {
      title: "Course Introduction",
      lesson_type: "video",
      video_public_id: course.intro_video_public_id,
      is_preview: true,
    };
    openPreviewModal(introLesson);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/courses/${course.id}`;
    const shareData = {
      title: course.title,
      text: `Check out this course: ${course.title}`,
      url: shareUrl,
    };

    try {
      
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        toast.success("Shared successfully!");
      } else {
        
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Course link copied to clipboard!");
      }
    } catch (error) {
      
      if (error.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(shareUrl);
          toast.success("Course link copied to clipboard!");
        } catch (clipboardError) {
          toast.error("Failed to share course");
        }
      }
    }
  };

  const handleGiftCourse = () => {
    
    if (Number(course.price) !== 0) {
      toast.error("Only free courses can be gifted at this time");
      return;
    }
    setGiftModalOpen(true);
  };

  return (
    <>
      <div className="relative z-20 hidden w-full shrink-0 lg:block lg:w-[376px]">
        <div className="sticky top-24 space-y-6">
          <div className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_12px_32px_rgba(20,45,48,0.12)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
            <div
              onClick={handleIntroClick}
              className="group relative aspect-video cursor-pointer border-b border-border bg-[#092D2C]"
            >
              <img
                src={
                  course.thumbnail_url || "https://via.placeholder.com/400x225"
                }
                alt={course.title}
                className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex size-14 items-center justify-center rounded-full bg-white/95 shadow-lg transition-transform group-hover:scale-110">
                  <Play className="ml-1 size-6 fill-current text-[#087F79]" />
                </div>
              </div>
              <div className="absolute bottom-3 w-full text-center">
                <span className="rounded-full bg-[#092D2C]/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                  Preview this course
                </span>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-5 flex items-center gap-3">
                {activeDiscount ? (
                  <>
                    <span className="text-3xl font-semibold text-ink">
                      {formatPrice(activeDiscount.discountedPrice)}
                    </span>
                    <span className="text-lg font-normal text-ink-muted line-through">
                      {formatPrice(activeDiscount.originalPrice)}
                    </span>
                    <span className="ml-auto rounded-full bg-brand-tint px-2.5 py-1 text-xs font-semibold text-brand">
                      {activeDiscount.value}% OFF
                    </span>
                  </>
                ) : (
                  <span className="text-3xl font-semibold text-ink">
                    {formatPrice(course.price)}
                  </span>
                )}
              </div>

              <CourseActionButtons
                course={course}
                activeDiscount={activeDiscount}
                isEnrolled={isEnrolled}
                onEnrollSuccess={onEnrollSuccess}
                className="mb-3"
              />
              <p className="mb-6 text-center text-xs text-ink-muted">
                30-Day Money-Back Guarantee
              </p>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-ink">
                  This course includes:
                </h4>
                <ul className="space-y-2.5 text-sm text-ink-muted">
                  <li className="flex items-center gap-3">
                    <PlayCircle className="size-4 text-brand" />
                    <span>{formatDuration(totalDuration)} on-demand video</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <FileText className="size-4 text-brand" />
                    <span>
                      {course.total_resources || 0} downloadable resources
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Infinity className="size-4 text-brand" />
                    <span>Full lifetime access</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Smartphone className="size-4 text-brand" />
                    <span>Access on mobile and TV</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Award className="size-4 text-brand" />
                    <span>Verified QR certificate of completion</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <button
                  onClick={handleShare}
                  className="text-xs font-semibold text-ink underline hover:text-brand"
                >
                  Share
                </button>
                <button
                  onClick={handleGiftCourse}
                  className="text-xs font-semibold text-ink underline hover:text-brand"
                >
                  Gift this course
                </button>
                <button className="text-xs font-semibold text-ink underline hover:text-brand">
                  Apply Coupon
                </button>
              </div>
            </div>
          </div>

          <CourseChatCard courseId={course.id} isEnrolled={isEnrolled} />
        </div>
      </div>
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-neutral-900 border-t border-gray-200 dark:border-neutral-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                {activeDiscount ? (
                  <>
                    <span className="text-xl sm:text-2xl font-bold text-foreground">
                      {formatPrice(activeDiscount.discountedPrice)}
                    </span>
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(activeDiscount.originalPrice)}
                    </span>
                  </>
                ) : (
                  <span className="text-xl sm:text-2xl font-bold text-foreground">
                    {formatPrice(course.price)}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">30-Day Money-Back</p>
            </div>

            <Button
              onClick={handleEnroll}
              className="h-11 px-6 sm:px-8 text-sm sm:text-base font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
            >
              {isEnrolled ? "Go to Course" : "Enroll Now"}
            </Button>
          </div>
        </div>
      </div>

      <div className="lg:hidden h-20" />

      {}
      <GiftCourseModal
        isOpen={giftModalOpen}
        onClose={() => setGiftModalOpen(false)}
        courseId={course.id}
        courseTitle={course.title}
      />
    </>
  );
}

