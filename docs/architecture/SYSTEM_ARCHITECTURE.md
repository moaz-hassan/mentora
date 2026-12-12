# Mentora System Architecture

## 1. High-Level Full-Stack Topology

![system_architecture diagram 1](../diagrams/system_architecture-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
flowchart LR
    subgraph Client["Frontend (Next.js 16.5 + React 19 + Tailwind 4.3)"]
        UI["App Router Pages & Components"]
        API["lib/apiClient.js & lib/apiCalls/*"]
        SOCK_C["hooks/useSocket.js (JWT Handshake)"]
        STORE["Zustand Auth/Course Stores + React Query"]
    end

    subgraph Backend["Backend (Node.js ESM + Express 5 + Socket.io)"]
        MW["Helmet + Compression + CORS + Rate Limiters + Auth/Audit MW"]
        ROUTES["38 Domain Route Modules (~214 Endpoints)"]
        CTRL["Ultra-Thin Controllers"]
        SVC["Services (Business Logic + ACID Transactions)"]
        REPO["Repositories (Mongoose 9 + .lean() + Sessions)"]
        SOCK_S["Socket.io Server (io.use JWT Auth)"]
    end

    subgraph Async["Background Infrastructure"]
        BULL["Bull Queues (emails, logging, notifications)"]
        WORKERS["Standalone Workers (src/workers/index.js)"]
        CRON["node-cron (Distributed Redis Locks)"]
    end

    subgraph Data["Data & External Services"]
        MONGO[("MongoDB 8.0 Replica Set (rs0)")]
        REDIS[("Redis 8 (Cache SCAN + Locks + Queues)")]
        STRIPE["Stripe (Intents + Raw Webhooks)"]
        CLOUD["Cloudinary (HLS Video & Images)"]
        SUPA["Supabase Storage (Materials & PDFs)"]
        GEMINI["Google Gemini (@google/genai)"]
    end

    UI --> STORE
    STORE --> API
    UI --> SOCK_C
    API -->|"HTTPS + Bearer JWT"| MW
    SOCK_C -->|"WSS + auth.token"| SOCK_S
    MW --> ROUTES --> CTRL --> SVC --> REPO --> MONGO
    SOCK_S --> SVC
    SVC --> REDIS
    SVC --> BULL --> REDIS --> WORKERS --> MONGO
    CRON --> REDIS
    CRON --> BULL
    SVC --> STRIPE
    SVC --> CLOUD
    SVC --> SUPA
    SVC --> GEMINI
```

</details>

---

## 2. Strict 4-Tier Backend Architecture

Mentora enforces a downward-only dependency flow verified by `npm run check:layers`:

![system_architecture diagram 2](../diagrams/system_architecture-2.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
flowchart TD
    R["Routes (src/routes/) + Validators (src/validators/)"] --> C["Controllers (src/controllers/) — HTTP I/O Only"]
    C --> S["Services (src/services/) — Business Rules, Permissions, Transactions, Events"]
    S --> D["Repositories (src/repositories/) — All Mongoose Queries, Aggregations & Sessions"]
    D --> M["Models (src/models/) — Pure Schemas, Validators & Indexes"]
    S --> F["DTO Formatters (src/utils/formatters/) — Clean JSON Serialization"]
```

</details>

| Layer | Responsibility | Strictly Forbidden |
|---|---|---|
| **Routes & Validators** | Mount middleware (`authenticate`, `authorize`, rate limiters), run `express-validator` + `validateResult` | Business logic, DB access |
| **Controllers** | Read `req.body`/`params`/`query`/`user`, invoke Service, return unified `{ success, message, data }` | Calculations, direct model/repo calls, leaking raw `error.message` |
| **Services** | Domain workflows, authorization/ownership checks, `runInTransaction()`, caching, Bull dispatch, `emitContentChange()` | Direct Mongoose `.find()`/`.create()`/`.aggregate()` |
| **Repositories** | Pure Mongoose queries (`.lean()`, `returnDocument: "after"`, `runValidators: true`, `escapeRegex()`, `{ session }`) | HTTP objects (`req`/`res`), business emails |
| **Models** | Schema types, enums, virtuals (`id`), compound/unique/text/TTL indexes | Business methods, side-effect hooks |

---

## 3. Core Infrastructure & Reliability Patterns

- **ACID Multi-Document Transactions (`src/utils/transaction.util.js`)**: `runInTransaction(fn)` wraps multi-document mutations (Stripe payment fulfillment, instructor application approval) in `mongoose.startSession()` + `session.withTransaction()`, with automatic standalone fallback for non-replica-set local tests.
- **Zero Import-Time Side Effects**: `src/app.js` exports `{ app, server, io }` without connecting to DB/Redis or calling `listen()`. Bootstrapping and graceful shutdown (`SIGINT`/`SIGTERM` draining Socket.io → HTTP → Bull → Redis → MongoDB) live exclusively in `server.js` and `src/workers/index.js`.
- **Health Probes**:
  - `GET /health/live` — liveness probe (`200` + uptime).
  - `GET /health/ready` — readiness probe checking live MongoDB `readyState === 1` and Redis availability.
- **Security Hardening**: `helmet()`, `compression()`, strict CORS (`CLIENT_URL`), `express.json({ limit: "2mb", verify })` preserving `req.rawBody` for Stripe webhooks, `sanitize-html` (`sanitize.util.js`), `escapeRegex()`, and `mongoose.set("strict", "throw")` in dev/test.
- **Future RAG Readiness (`src/utils/ragEvents.util.js`)**: Content models carry hidden `plain_text`, `content_hash`, and `transcript` fields plus a zero-overhead `emitContentChange()` event bus ready for Phase 8 MongoDB Atlas Vector Search (`$vectorSearch`).
