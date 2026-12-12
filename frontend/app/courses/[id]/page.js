
"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Play } from "lucide-react";
import CourseHeader from "@/components/pages/courses/courseDetails/CourseHeader";
import CourseCurriculum from "@/components/pages/courses/courseDetails/CourseCurriculum";
import InstructorSection from "@/components/pages/courses/courseDetails/InstructorSection";
import CourseReviews from "@/components/pages/courses/courseDetails/CourseReviews";
import CourseSidebar from "@/components/pages/courses/courseDetails/CourseSidebar";
import { getActiveDiscount } from "@/lib/utils/courseUtils";
import { calculateTotalLessons, calculateTotalDuration } from "@/lib/utils/courseUtils";
import PreviewLessonModal from "@/components/modals/PreviewLessonModal";
import CoursePageSkeleton from "@/components/skeleton/CoursePageSkeleton";
import CourseNotFound from "@/components/fallback/CourseNotFound";
import getCourseById from "@/lib/apiCalls/courses/getCourseById";
import checkEnrollment from "@/lib/apiCalls/enrollments/checkEnrollment";
import enrollInCourse from "@/lib/apiCalls/enrollments/enrollInCourse";
import useAuthStore from "@/store/authStore";
import { toast } from "sonner";

export default function CoursePreviewPage() {
  const params = useParams();
  const { isAuthenticated } = useAuthStore();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previewModal, setPreviewModal] = useState({
    isOpen: false,
    lesson: null,
  });
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    fetchCoursePreview();
    checkUserEnrollment();
  }, [params.id]);

  const fetchCoursePreview = async () => {
    try {
      const response = await getCourseById(params.id);
      if (response.success) {
        setCourse(response.data);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching course:", error);
      setLoading(false);
    }
  };

  const checkUserEnrollment = async () => {
    try {
      const enrolled = await checkEnrollment(params.id);
      setIsEnrolled(enrolled);
    } catch (error) {
      console.error("Error checking enrollment:", error);
      setIsEnrolled(false);
    }
  };

  const openPreviewModal = (lesson) => {
    setPreviewModal({
      isOpen: true,
      lesson: lesson,
    });
  };

  const handleIntroClick = () => {
    if (!course?.intro_video_public_id) return;
    const introLesson = {
      title: "Course Introduction",
      lesson_type: "video",
      video_public_id: course.intro_video_public_id,
      hls_url: course.intro_video_hls_url || null,
      video_url: course.intro_video_url || null,
      is_preview: true,
    };
    openPreviewModal(introLesson);
  };

  const closePreviewModal = () => {
    setPreviewModal({
      isOpen: false,
      lesson: null,
    });
  };

  const handleEnrollmentSuccess = () => {
    setIsEnrolled(true);
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to enroll in this course");
      return;
    }

    try {
      const response = await enrollInCourse(course.id);
      if (response.success) {
        handleEnrollmentSuccess();
        toast.success("Enrolled successfully!");
      } else {
        toast.error(response.message || "Failed to enroll");
      }
    } catch (error) {
      console.error("Enrollment error:", error);
      toast.error("An error occurred while enrolling");
    }
  };

  if (loading) return <CoursePageSkeleton />;
  if (!course) return <CourseNotFound />;

  const totalLessons = calculateTotalLessons(course.Chapters);
  const totalDuration = calculateTotalDuration(course.Chapters);
  const activeDiscount = getActiveDiscount(course);

  return (
    <div className="relative min-h-screen bg-canvas pb-20 text-ink lg:pb-16">
      {/* Mobile Deep-Teal Editorial Hero */}
      <div className="bg-gradient-to-br from-[#092D2C] via-[#0B494E] to-[#087F79] lg:hidden">
        <div className="px-4 py-8">
          <CourseHeader course={course} />
        </div>
      </div>

      {/* Desktop Deep-Teal Editorial Hero Band */}
      <div className="absolute left-0 top-0 z-0 hidden h-[440px] w-full bg-gradient-to-br from-[#092D2C] via-[#0B494E] to-[#087F79] lg:block" />

      <div className="relative z-10 mx-auto max-w-7xl lg:px-8 lg:py-10">
        <div className="flex flex-col items-start gap-8 lg:flex-row">
          <div className="w-full min-w-0 flex-1">
            <div className="hidden lg:block">
              <CourseHeader course={course} />
            </div>

            {/* Mobile Preview Poster */}
            <div className="-mt-4 mb-8 px-4 lg:hidden">
              <div
                onClick={handleIntroClick}
                className="group relative aspect-video cursor-pointer overflow-hidden rounded-[20px] border-2 border-white/80 bg-[#092D2C] shadow-xl"
              >
                <img
                  src={course.thumbnail_url || "https://via.placeholder.com/400x225"}
                  alt={course.title}
                  className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-white/95 shadow-lg transition-transform group-hover:scale-110">
                    <Play className="ml-1 size-6 fill-current text-[#087F79]" />
                  </div>
                </div>
                <div className="absolute bottom-3 w-full text-center">
                  <span className="rounded-full bg-[#092D2C]/70 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                    Preview Course
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-7 px-4 lg:mt-6 lg:px-0">
              <div className="rounded-[20px] border border-border bg-surface p-5 sm:p-7">
                <CourseCurriculum
                  course={course}
                  openPreviewModal={openPreviewModal}
                  totalLessons={totalLessons}
                  totalDuration={totalDuration}
                />
              </div>

              <div className="rounded-[20px] border border-border bg-surface p-5 sm:p-7">
                <InstructorSection course={course} />
              </div>

              <div className="rounded-[20px] border border-border bg-surface p-5 sm:p-7">
                <CourseReviews course={course} isEnrolled={isEnrolled} />
              </div>
            </div>
          </div>

          <CourseSidebar
            course={course}
            activeDiscount={activeDiscount}
            totalDuration={totalDuration}
            openPreviewModal={openPreviewModal}
            isEnrolled={isEnrolled}
            onEnroll={handleEnroll}
            onEnrollSuccess={handleEnrollmentSuccess}
          />
        </div>
        <PreviewLessonModal
          isOpen={previewModal.isOpen}
          onClose={closePreviewModal}
          lesson={previewModal.lesson}
        />
      </div>
    </div>
  );
}