export function AnalyticsHeader({
  selectedCourse,
  onCourseChange,
  timeRange,
  onTimeRangeChange,
  courses,
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          ENGAGEMENT & QUIZ ANALYTICS
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          Course Performance Analytics
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Track student completion, watch time, and quiz mastery across your
          courses.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={selectedCourse}
          onChange={(e) => onCourseChange(e.target.value)}
          className="h-10 rounded-[12px] border border-border bg-surface px-3.5 text-sm font-medium text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        >
          <option value="all">All Courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>

        <select
          value={timeRange}
          onChange={(e) => onTimeRangeChange(e.target.value)}
          className="h-10 rounded-[12px] border border-border bg-surface px-3.5 text-sm font-medium text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="365">Last year</option>
        </select>
      </div>
    </div>
  );
}
