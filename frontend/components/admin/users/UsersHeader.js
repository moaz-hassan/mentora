export function UsersHeader({ totalUsers }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
        IDENTITY & ACCESS MANAGEMENT
        {totalUsers > 0 ? ` · ${totalUsers.toLocaleString()} USERS` : ""}
      </p>
      <h1 className="text-3xl font-semibold tracking-tight text-ink">
        Users Directory
      </h1>
      <p className="mt-1 text-sm text-ink-muted">
        Manage user accounts, role assignments, verification status, and
        moderation controls.
      </p>
    </div>
  );
}
