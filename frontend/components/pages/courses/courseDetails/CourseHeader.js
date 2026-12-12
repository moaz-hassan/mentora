import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Star, Users, Clock, Globe } from "lucide-react";
import { getInstructorName, getInstructorInitials } from "@/lib/utils/courseUtils";

export default function CourseHeader({ course }) {
  const instructorName = getInstructorName(course.Instructor);
  const instructorInitials = getInstructorInitials(course.Instructor);

  return (
    <div className="mb-8 text-white">
      <nav className="mb-4 flex items-center gap-2 text-xs font-medium text-[#66D9C6]">
        <Link href="/" className="transition-colors hover:text-white">
          Home
        </Link>
        <span className="opacity-60">/</span>
        <Link href="/courses" className="transition-colors hover:text-white">
          {course.category_name || "Courses"}
        </Link>
        <span className="opacity-60">/</span>
        <span className="max-w-[240px] truncate text-[#E0F3EE]">
          {course.title}
        </span>
      </nav>

      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Badge className="rounded-full border border-[#66D9C6]/30 bg-[#66D9C6]/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#66D9C6] hover:bg-[#66D9C6]/20">
          {course.category_name || "COURSE"}
        </Badge>
      </div>

      <h1 className="mb-4 text-3xl font-semibold leading-tight tracking-tight text-white lg:text-4xl">
        {course.title}
      </h1>

      <div
        className="prose prose-sm prose-invert mb-6 max-w-3xl text-base leading-relaxed text-[#E0F3EE]"
        dangerouslySetInnerHTML={{ __html: course.description || "" }}
      />

      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm">
        {course.average_rating ? (
          <div className="flex items-center gap-1.5 font-semibold text-amber-300">
            <span className="text-base">{course.average_rating}</span>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`size-3.5 ${
                    i < Math.round(course.average_rating)
                      ? "fill-current"
                      : "fill-white/20 text-white/20"
                  }`}
                />
              ))}
            </div>
            <Link
              href="#reviews"
              className="ml-1 text-xs font-medium text-[#66D9C6] underline hover:text-white"
            >
              ({course.total_reviews?.toLocaleString() || 0} ratings)
            </Link>
          </div>
        ) : (
          <span className="text-xs text-[#E0F3EE]/80">No ratings yet</span>
        )}

        <span className="text-white/25">·</span>

        <div className="flex items-center gap-1.5 text-[#EDF6F4]">
          <Users className="size-4 text-[#66D9C6]" />
          <span>{course.enrollments_count?.toLocaleString() || 0} students</span>
        </div>

        <span className="text-white/25">·</span>

        <div className="flex items-center gap-1.5 text-[#EDF6F4]">
          <Clock className="size-4 text-[#66D9C6]" />
          <span>
            Updated{" "}
            {new Date(course.updated_at || course.created_at).toLocaleDateString(
              "en-US",
              { month: "short", year: "numeric" }
            )}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 text-sm">
        <div className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-[#66D9C6] text-[#092D2C] ring-2 ring-white/15">
          {course.Instructor?.Profile?.avatar_url ? (
            <img
              src={course.Instructor.Profile.avatar_url}
              alt={instructorName}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-bold">{instructorInitials}</span>
          )}
        </div>
        <div>
          <p className="text-xs text-[#ADBFBE]">Created by</p>
          <p className="font-semibold text-white">{instructorName}</p>
        </div>
        <div className="ml-4 flex items-center gap-1.5 text-[#E0F3EE]">
          <Globe className="size-3.5 text-[#66D9C6]" />
          <span className="text-xs">English</span>
        </div>
      </div>
    </div>
  );
}
