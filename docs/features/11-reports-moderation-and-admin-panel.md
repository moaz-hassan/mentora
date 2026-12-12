# 11 — Reports, Moderation & Admin Panel

## 1. Overview & Business Rules
- **Admin Surface Protection**: Every `/api/admin/*` router is guarded by `authenticate`, `authorize("admin")`, and `auditLogMiddleware`.
- **Tamper-Safe Admin Audit Logging**: `auditLogMiddleware` inspects `req.originalUrl.startsWith("/api/admin")`, logs all non-GET mutations to `audit_logs` (`category: "admin"`, 365-day TTL), and automatically redacts sensitive keys (`password`, `token`, `secret`, `authorization`, `card`, `cvv`).
- **Content Moderation Reports**: Users can report courses, lessons, reviews, or chat issues via `/api/reports`; admins triage, resolve, or dismiss reports via `/api/admin/reports`.
- **Pre-Aggregated Analytics & Cron**: Daily revenue/enrollment/user metrics are rolled up in `stats_daily` (`_id: "YYYY-MM-DD"`). Monthly student progress & instructor performance emails run under **Redis Distributed Locks** (`withDistributedLock`) so multi-instance deployments never send duplicate digests.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/app/(dashboard)/dashboard/admin/**` (15 admin pages), `frontend/hooks/admin/{useAdminOverview,useAdminAnalytics,useAdminUsers}.js`, `frontend/lib/apiCalls/admin/*`, `frontend/components/reports/*` |
| **Backend Routes** | `backend/src/routes/reports/report.routes.js`, `backend/src/routes/admin/{analytics,categories,coupons,courses,financial,instructorApplications,instructors,logs,notifications,platform-analytics,reports,settings,users}.routes.js` |
| **Backend Middleware, Services & Crons** | `backend/src/middlewares/auditLog.middleware.js`, `backend/src/services/admin/*`, `backend/src/services/reports/report.service.js`, `backend/src/cron/*`, `backend/src/caching/lock.util.js` |
| **Repositories & Models** | `backend/src/repositories/admin/*`, `backend/src/repositories/reports/report.repository.js`, `backend/src/models/admin/*`, `backend/src/models/reports/report.model.js` |

---

## 3. Diagrams

### Report Moderation State Machine
![11-reports-moderation-and-admin-panel diagram 1](../diagrams/11-reports-moderation-and-admin-panel-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
stateDiagram-v2
    [*] --> pending : User submits POST /api/reports
    pending --> reviewing : Admin opens report
    reviewing --> resolved : Admin takes moderation action
    reviewing --> dismissed : Admin dismisses invalid report
```

</details>

### Admin Mutation & Audit Trail Pipeline
![11-reports-moderation-and-admin-panel diagram 2](../diagrams/11-reports-moderation-and-admin-panel-2.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
flowchart TD
    ADM["Admin Request (POST/PUT/PATCH/DELETE /api/admin/*)"] --> AUTH["authenticate + authorize('admin')"]
    AUTH --> MW["auditLogMiddleware (captures res.on('finish'))"]
    MW --> CTRL["Admin Controller -> Service -> Repository"]
    CTRL --> RES["HTTP Response"]
    MW --> REDACT["redactObject(req.body)"] --> LOG["AuditLog (category='admin', TTL 365d)"]
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#11-reports--admin-panel):
- User Reports: `/api/reports/*` (7 endpoints)
- Admin Panel: `/api/admin/{analytics,platform-analytics,categories,coupons,courses,financial,instructors,instructor-applications,logs,notifications,reports,settings,users}/*` (74 endpoints)
