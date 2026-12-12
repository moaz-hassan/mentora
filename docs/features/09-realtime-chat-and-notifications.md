# 09 — Real-Time Chat & Notifications

## 1. Overview & Business Rules
- **Mandatory Socket.io JWT Handshake Auth**: `io.use()` in `src/sockets/chat.socket.js` extracts the JWT from `socket.handshake.auth.token` (or `Authorization: Bearer`), verifies it against `userRepository.findAuthStateById()`, checks `is_active`, `is_email_verified`, `deleted_at`, and `token_version`, and binds `socket.userId` & `socket.userRole`.
- **Zero User Impersonation**: All socket handlers (`authenticate`, `join_room`, `leave_room`, `send_message`, `typing`, `mark_read`) derive identity exclusively from `socket.userId`, ignoring any client-supplied `userId`.
- **XSS Sanitization & Caching**: Text messages pass through `sanitizeHTML()` before saving to MongoDB (`chat_messages`), caching in Redis (`caching/redis.util.js`), and broadcasting to `room_{roomId}`.
- **Cursor-Based Message History**: `chatMessageRepository.findByRoomId()` supports cursor pagination (`before` timestamp) for fast infinite scroll.
- **Notifications**: Uses an ESR compound index `{ user_id: 1, is_read: 1, createdAt: -1 }` for fast unread counts and feeds; scheduled notifications are processed by `notificationWorker.js`.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/app/chats/page.js`, `frontend/app/chats/[chatId]/page.js`, `frontend/app/notifications/page.js`, `frontend/hooks/useSocket.js`, `frontend/hooks/chat/useChats.js`, `frontend/hooks/notifications/useNotifications.js`, `frontend/components/pages/chats/*`, `frontend/components/notifications/*` |
| **Backend Sockets** | `backend/src/sockets/chat.socket.js`, `backend/src/sockets/group-chat/{authenticate,room,message,status,disconnect}.handler.js` |
| **Backend Routes & Services** | `backend/src/routes/communication/{chat,notification}.routes.js`, `backend/src/controllers/communication/*`, `backend/src/services/communication/*` |
| **Repositories, Models & Workers** | `backend/src/repositories/communication/{chat,notification,notificationLog}.repository.js`, `backend/src/models/communication/*`, `backend/src/workers/notificationWorker.js` |

---

## 3. Diagrams

### JWT Socket Handshake & Real-Time Message Flow
![09-realtime-chat-and-notifications diagram 1](../diagrams/09-realtime-chat-and-notifications-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
sequenceDiagram
    actor User
    participant FE as useSocket.js (React)
    participant IO as Socket.io Server (io.use)
    participant DB as MongoDB
    participant Redis as Redis Cache

    User->>FE: Open Chat
    FE->>IO: Connect WSS { auth: { token: JWT } }
    IO->>DB: findAuthStateById() + check tv/active/verified
    IO-->>FE: Connection Accepted (socket.userId bound)
    FE->>IO: emit("authenticate")
    IO->>DB: chatParticipantRepository.findByUser(socket.userId)
    IO-->>FE: emit("authenticated", { rooms })

    User->>FE: Send message
    FE->>IO: emit("send_message", { roomId, message })
    IO->>DB: Verify ChatParticipant(room_id, socket.userId)
    IO->>IO: sanitizeHTML(message)
    IO->>DB: Save ChatMessage
    IO->>Redis: addMessageToCache(roomId, msg)
    IO-->>FE: io.to("room_"+roomId).emit("message_received")
```

</details>

---

## 4. Key Endpoints & Socket Events
See [API_REFERENCE.md](../api/API_REFERENCE.md#9-chat--notifications):
- REST Chat: `/api/chat/*` (18 endpoints: rooms, messages, participants, unread counts, search)
- REST Notifications: `/api/notifications/*` (7 endpoints: list, unread count, mark read, mark all read, delete)
- Socket Events: `authenticate`, `join_room`, `leave_room`, `send_message`, `typing`, `mark_read`, `check_online_status`
