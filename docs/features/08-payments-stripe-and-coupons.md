# 08 — Payments, Stripe & Coupons

## 1. Overview & Business Rules
- **Server-Authoritative Pricing**: `payment.service.js` (`computeCoursePrice`) always calculates the final price from `Course.price` / `discount_price` and any valid `Coupon` — client-supplied `amount` values are completely ignored.
- **Atomic Coupon Claims**: `couponRepository.claimUsage()` uses a conditional `$expr: { $lt: ["$used_count", "$max_uses"] }` + `$inc: { used_count: 1 }` so concurrent checkouts can never exceed `max_uses`.
- **Stripe Raw-Body Webhook Verification**: `src/app.js` captures `req.rawBody` inside `express.json({ verify })` for `/api/payments/webhook` so `stripe.webhooks.constructEvent()` always validates the exact cryptographic HMAC signature.
- **Idempotency & ACID Fulfillment**:
  - `stripe.paymentIntents.create()` receives `idempotencyKey: "pi_{paymentId}"`.
  - Incoming webhooks check `PaymentEvent` (`provider_event_id` unique) first — duplicate webhook deliveries return `200 { received: true, duplicate: true }` with zero double-charges or duplicate enrollments.
  - `payment_intent.succeeded` executes inside `runInTransaction()`: records `PaymentEvent` → marks `Payment` `completed` → claims `Coupon` usage → creates `Enrollment` → increments `StatsDaily` (`completed_payments`, `gross_revenue`, `new_enrollments`) → writes `AuditLog`.
- **IDOR Protection**: `GET /api/payments/:id` restricts access to the payment owner or `admin`.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/lib/utils/handlePurchase.js`, `frontend/app/(dashboard)/dashboard/admin/financial/page.js`, `frontend/app/(dashboard)/dashboard/admin/coupons/page.js`, `frontend/app/(dashboard)/dashboard/instructor/earnings/page.js`, `frontend/hooks/earnings/useEarnings.js` |
| **Backend Routes & Validators** | `backend/src/routes/payments/payment.routes.js`, `backend/src/routes/courses/coupon.routes.js`, `backend/src/routes/admin/{coupons,financial}.routes.js`, `backend/src/validators/payments/*` |
| **Backend Controllers & Services** | `backend/src/controllers/payments/{payment,coupon}.controller.js`, `backend/src/services/payments/{payment,stripe,coupon}.service.js` |
| **Repositories & Models** | `backend/src/repositories/payments/{payment,paymentEvent,coupon,paymentLog}.repository.js`, `backend/src/models/payments/*`, `backend/src/utils/transaction.util.js` |

---

## 3. Diagrams

### End-to-End Stripe Checkout & ACID Webhook Fulfillment
![08-payments-stripe-and-coupons diagram 1](../diagrams/08-payments-stripe-and-coupons-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
sequenceDiagram
    actor Student
    participant FE as Checkout UI
    participant API as Payments API
    participant Stripe as Stripe API
    participant TX as MongoDB ACID Transaction

    Student->>FE: Click "Buy Course" (+ optional coupon_code)
    FE->>API: POST /api/payments/stripe-intent { course_id, coupon_code }
    API->>API: computeCoursePrice() (server-authoritative)
    API->>TX: Create Payment (status="pending")
    API->>Stripe: paymentIntents.create(amount, idempotencyKey="pi_"+paymentId)
    Stripe-->>API: client_secret
    API-->>FE: 201 { payment, client_secret }

    FE->>Stripe: Confirm Card Payment (Stripe.js)
    Stripe->>API: POST /api/payments/webhook (rawBody + stripe-signature)
    API->>API: constructEvent() & check PaymentEvent.provider_event_id
    API->>TX: Start Session (withTransaction)
    TX->>TX: Insert PaymentEvent (unique event.id)
    TX->>TX: Update Payment -> completed
    TX->>TX: Coupon.claimUsage() + Create Enrollment
    TX->>TX: StatsDaily.incrementToday() + AuditLog.create()
    TX-->>API: Commit
    API-->>Stripe: 200 { received: true }
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#8-payments--coupons):
- Payments: `GET /api/payments` (Admin), `GET /api/payments/:id`, `POST /api/payments`, `POST /api/payments/stripe-intent`, `POST /api/payments/webhook`, `PUT/DELETE /api/payments/:id`
- Coupons: `GET/POST /api/coupons`, `POST /api/coupons/validate`, `PUT/DELETE /api/coupons/:id`
