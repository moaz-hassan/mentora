# 02 — Users, Profiles & Instructor Applications

## 1. Overview & Business Rules
- **Embedded Profile**: Profile data (`bio`, `avatar_url`, `headline`, `social_links`) is embedded directly inside `users.profile` — no separate `profiles` collection.
- **Admin User Management**:
  - `GET /api/users` returns paginated users (`page`, `limit ≤ 100`, `total`, `totalPages`) excluding soft-deleted accounts (`deleted_at: null`).
  - `PUT /api/users/:id` whitelists only `first_name`, `last_name`, and `role` (prevents mass assignment of `password`/`is_email_verified`).
  - **Admin Safety Guards**: Cannot delete self (`CANNOT_DELETE_SELF`), cannot toggle self (`CANNOT_TOGGLE_SELF`), cannot demote self (`CANNOT_DEMOTE_SELF`), and cannot delete/deactivate/demote the last active admin (`LAST_ADMIN`).
- **Instructor Upgrade Workflow**: Students submit an application (`motivation`, `experience`, `links[]`) protected by a partial unique index preventing duplicate pending applications. Admins approve or reject via `/api/admin/instructor-applications`. Approval runs inside an **ACID transaction** updating the application status, flipping `users.role` to `"instructor"`, and incrementing `token_version`.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/app/profile/page.js`, `frontend/app/become-instructor/page.js`, `frontend/app/(dashboard)/dashboard/admin/users/page.js`, `frontend/hooks/profile/useSettings.js`, `frontend/hooks/admin/useAdminUsers.js`, `frontend/lib/apiCalls/student/profile.apiCall.js`, `frontend/lib/apiCalls/users/*` |
| **Backend Routes & Validators** | `backend/src/routes/users/user.routes.js`, `profile.routes.js`, `backend/src/routes/admin/users.routes.js`, `instructorApplications.routes.js`, `backend/src/validators/users/*` |
| **Backend Controllers & Services** | `backend/src/controllers/users/user.controller.js`, `profile.controller.js`, `instructorApplication.controller.js`, `backend/src/services/users/*` |
| **Repositories & Models** | `backend/src/repositories/auth/user.repository.js`, `backend/src/repositories/users/instructorApplication.repository.js`, `backend/src/models/users/instructor_application.model.js` |

---

## 3. Diagrams

### Instructor Application Lifecycle
![02-users-profiles-and-instructor-applications diagram 1](../diagrams/02-users-profiles-and-instructor-applications-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
stateDiagram-v2
    [*] --> pending : Student POST /api/users/become-instructor
    pending --> approved : Admin PATCH /api/admin/instructor-applications/:id/approve
    pending --> rejected : Admin PATCH /api/admin/instructor-applications/:id/reject
    rejected --> pending : Student re-applies later
```

</details>

### Atomic Approval Transaction Flow
![02-users-profiles-and-instructor-applications diagram 2](../diagrams/02-users-profiles-and-instructor-applications-2.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
sequenceDiagram
    actor Admin
    participant API as Admin Applications API
    participant TX as runInTransaction (MongoDB Session)
    participant DB as MongoDB
    participant Notif as Notification & Audit Services

    Admin->>API: PATCH /api/admin/instructor-applications/:id/approve
    API->>TX: Start ACID Session
    TX->>DB: findOneAndUpdatePending(status="approved")
    TX->>DB: updateRoleIfCurrentAndRevoke("student" -> "instructor", tv++)
    TX-->>API: Commit Transaction
    API->>Notif: recordSecurityEvent + createNotification(user_id)
    API-->>Admin: 200 OK { application, role_changed: true }
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#2-users-profiles--instructor-applications):
- `GET /api/profile` | `PUT /api/profile`
- `GET /api/users` | `GET /api/users/:id` | `PUT /api/users/:id` | `DELETE /api/users/:id`
- `PATCH /api/admin/users/:id/status`
- `POST /api/users/become-instructor`
- `GET /api/admin/instructor-applications` | `PATCH /api/admin/instructor-applications/:id/approve` | `PATCH /api/admin/instructor-applications/:id/reject`
