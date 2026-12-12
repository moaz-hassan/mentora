# 01 — Auth & Security

## 1. Overview & Business Rules
- **Student-Only Public Registration**: `POST /api/auth/register` always forces `role: "student"`, ignoring any client-supplied role.
- **Hardened Verification & Reset Tokens**: 6-digit OTPs are hashed with SHA-256 (`token_hash`), single active token per `(email, purpose)`, capped at `5` failed attempts before burning, verified via `crypto.timingSafeEqual`, and auto-expired via MongoDB TTL (`24h` verify-email / `30m` reset-password).
- **Brute-Force & Enumeration Protection**:
  - Constant-time login failure (dummy `bcrypt.compare` on unknown/deleted emails).
  - Atomic `$inc` failed-login counter locking the account for 15 minutes after 5 consecutive failures (`429 ACCOUNT_LOCKED`).
  - Generic `200` responses + 60-second per-email cooldown on `forgot-password` and `resend-verification`.
- **Stateless + Revocable JWTs**: Every JWT embeds `tv` (`token_version`). Password reset, password change, logout-all, role change, status toggle, or soft-delete atomically increments `token_version`, immediately invalidating all old tokens (`401 TOKEN_REVOKED`).
- **Async Email Queue**: Auth emails are enqueued via Bull (`emailQueue`) and sent by `src/workers/emailWorker.js` so HTTP requests never block on SMTP.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend Pages** | `frontend/app/(auth)/login/page.js`, `frontend/app/(auth)/sign-up/page.js`, `frontend/app/(auth)/verify-email/page.js`, `frontend/app/(auth)/forgot-password/page.js`, `frontend/app/(auth)/reset-password/page.js` |
| **Frontend Store & API** | `frontend/store/authStore.js`, `frontend/components/AuthProvider.js`, `frontend/lib/apiClient.js`, `frontend/lib/apiCalls/auth/*`, `frontend/components/student/SecuritySettings.jsx` |
| **Backend Routes & Validators** | `backend/src/routes/auth/auth.routes.js`, `backend/src/validators/auth/auth.validator.js`, `backend/src/rate-limiters/auth.limiter.js` |
| **Backend Middleware & Controllers** | `backend/src/middlewares/auth.middleware.js`, `backend/src/middlewares/validateResult.middleware.js`, `backend/src/controllers/auth/auth.controller.js` |
| **Backend Services & Repos** | `backend/src/services/auth/auth.service.js`, `token.service.js`, `email.service.js`, `securityAudit.service.js`, `backend/src/repositories/auth/user.repository.js`, `token.repository.js` |
| **Models & Workers** | `backend/src/models/auth/user.model.js`, `token.model.js`, `backend/src/models/admin/auditLog.model.js`, `backend/src/workers/emailWorker.js` |

---

## 3. Diagrams

### Registration, Verification & JWT Session Flow
![01-auth-and-security diagram 1](../diagrams/01-auth-and-security-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
sequenceDiagram
    actor User
    participant FE as Next.js Frontend
    participant API as Express Auth API
    participant DB as MongoDB (users & tokens)
    participant Q as Redis / Bull emailWorker

    User->>FE: Submit Sign Up form
    FE->>API: POST /api/auth/register
    API->>DB: Create User (role="student", is_email_verified=false)
    API->>DB: Save SHA-256 Token (TTL 24h, attempts=0)
    API->>Q: Enqueue verification email
    API-->>FE: 201 Created (User DTO)

    User->>FE: Open verification link (/verify-email)
    FE->>API: POST /api/auth/verify-email { email, token }
    API->>DB: timingSafeEqual(hash) & delete token
    API->>DB: Mark is_email_verified=true
    API-->>FE: 200 OK

    User->>FE: Sign In (/login)
    FE->>API: POST /api/auth/login { email, password }
    API->>DB: Check lock, bcrypt.compare, reset failed_logins
    API-->>FE: 200 OK { user, token (JWT with tv=token_version) }
```

</details>

### Account Security & Lockout State Machine
![01-auth-and-security diagram 2](../diagrams/01-auth-and-security-2.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
stateDiagram-v2
    [*] --> Unverified : POST /auth/register
    Unverified --> Active : POST /auth/verify-email
    Active --> Locked : 5 failed logins (atomic $inc)
    Locked --> Active : 15m window expires or valid login
    Active --> Disabled : Admin PATCH /admin/users/:id/status
    Disabled --> Active : Admin re-enables
    Active --> SoftDeleted : Admin DELETE /users/:id (deleted_at set, tv++)
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#1-authentication-apiauth) for complete request/response JSON payloads:
- `POST /api/auth/register` | `POST /api/auth/login` | `GET /api/auth/me`
- `POST /api/auth/verify-email` | `POST /api/auth/resend-verification`
- `POST /api/auth/forgot-password` | `POST /api/auth/reset-password`
- `POST /api/auth/change-password` | `POST /api/auth/logout-all`
