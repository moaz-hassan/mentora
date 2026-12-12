"use client";

import CourseProgress from "./CourseProgress";
import SectionItem from "./SectionItem";

export default function CurriculumSidebar({
  chapters = [],
  currentLessonId,
  currentQuizId,
  completedLessons = [],
  completedQuizzes = [],
  progressPercentage = 0,
  totalLessons = 0,
  completedCount = 0,
  expandedSections = [],
  onLessonSelect,
  onQuizSelect,
  onToggleSection,
}) {
  const sortedChapters = [...chapters].sort(
    (a, b) => a.order_number - b.order_number
  );

  return (
    <div className="flex h-full flex-col bg-surface text-ink">
      {/* Mentora v2 Drawer Header */}
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h3 className="text-base font-semibold text-ink">Course Content</h3>
        <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-xs font-semibold text-brand">
          {completedCount} / {totalLessons} Done
        </span>
      </div>

      <CourseProgress
        percentage={progressPercentage}
        completedCount={completedCount}
        totalCount={totalLessons}
      />

      <div className="flex-1 overflow-y-auto">
        {sortedChapters.map((chapter, index) => (
          <SectionItem
            key={chapter.id}
            section={chapter}
            sectionNumber={index + 1}
            isExpanded={expandedSections.includes(chapter.id)}
            currentLessonId={currentLessonId}
            currentQuizId={currentQuizId}
            completedLessons={completedLessons}
            completedQuizzes={completedQuizzes}
            onToggle={() => onToggleSection(chapter.id)}
            onLessonSelect={onLessonSelect}
            onQuizSelect={onQuizSelect}
          />
        ))}
      </div>
    </div>
  );
}
