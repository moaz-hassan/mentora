export function RecentActivity({ activities = [], loading = false }) {
  if (loading) {
    return (
      <div className="rounded-[20px] border border-border bg-surface p-6">
        <h2 className="mb-4 text-base font-semibold text-ink">
          Recent Platform Activity
        </h2>
        <div className="flex h-32 items-center justify-center">
          <div className="size-8 animate-spin rounded-full border-2 border-border border-t-brand" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[20px] border border-border bg-surface p-6">
      <h2 className="mb-4 text-base font-semibold text-ink">
        Recent Platform Activity
      </h2>
      {activities.length === 0 ? (
        <div className="rounded-[12px] bg-soft py-8 text-center text-sm text-ink-muted">
          No recent platform activity
        </div>
      ) : (
        <div className="space-y-2.5">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start justify-between gap-4 rounded-[12px] bg-soft px-4 py-3"
            >
              <div className="flex items-start gap-3">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">
                    {activity.action}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {activity.course} · {activity.instructor}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                {activity.time}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
