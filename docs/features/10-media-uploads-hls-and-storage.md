# 10 — Media Uploads, HLS Video & File Storage

## 1. Overview & Business Rules
- **Direct-to-Cloudinary Video & Image Uploads**: Rather than routing large video files through Node.js RAM, instructors request a short-lived cryptographic signature from `/api/cloudinary/*-signature` and upload directly from the browser to Cloudinary, which automatically transcodes videos into adaptive **HLS** streams.
- **Role-Restricted Upload Credentials**:
  - `POST /api/cloudinary/video-signature` and `POST /api/cloudinary/material-signature` require `authorize("instructor", "admin")` + `uploadLimiter`.
  - `POST /api/cloudinary/image-signature` allows authenticated users (e.g., profile avatars) with `uploadLimiter`.
- **Supabase Storage for Lesson Materials & Certificates**:
  - `POST /api/materials/upload` requires `authorize("instructor", "admin")`, `uploadLimiter`, strict extension allowlist (`pdf`, `doc`, `docx`, `ppt`, `pptx`, `xls`, `xlsx`, `txt`, `md`, `csv`, `zip`, images), 50MB cap, and `handleMulterError`.
  - Materials are stored privately in Supabase Storage (`MATERIALS_BUCKET`) and served only via short-TTL signed download URLs (`300s`).

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/hooks/course/useVideoUpload.js`, `frontend/lib/apiCalls/cloudinary/*`, `frontend/lib/apiCalls/supabase/*`, `frontend/lib/apiCalls/courses/uploadCourseContent.js` |
| **Backend Routes & Middleware** | `backend/src/routes/media/{cloudinary,materialUpload}.routes.js`, `backend/src/middlewares/upload.middleware.js`, `backend/src/rate-limiters/api.limiter.js` |
| **Backend Controllers & Utils** | `backend/src/controllers/media/{cloudinary,materialUpload}.controller.js`, `backend/src/utils/cloudinary.util.js`, `backend/src/utils/supabaseStorage.util.js` |

---

## 3. Diagrams

### Signed Cloudinary HLS & Supabase Material Upload Flows
![10-media-uploads-hls-and-storage diagram 1](../diagrams/10-media-uploads-hls-and-storage-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
sequenceDiagram
    actor Instructor
    participant FE as Course Editor
    participant API as Media API (uploadLimiter)
    participant Cloud as Cloudinary (HLS)
    participant Supa as Supabase Storage

    Note over Instructor,Cloud: Video Upload (Direct-to-Cloud)
    Instructor->>FE: Select Lesson Video
    FE->>API: POST /api/cloudinary/video-signature
    API-->>FE: 200 { signature, timestamp, api_key, folder }
    FE->>Cloud: Direct Multipart Upload (with signature)
    Cloud-->>FE: { secure_url, public_id, playback_url (HLS) }

    Note over Instructor,Supa: Material Upload (Validated)
    Instructor->>FE: Attach PDF/ZIP Material
    FE->>API: POST /api/materials/upload (multipart <= 50MB)
    API->>API: Validate extension & role (instructor/admin)
    API->>Supa: Upload to private MATERIALS_BUCKET
    API->>Supa: Create 300s Signed Preview URL
    API-->>FE: 200 { public_id, file_type, temp_download_url }
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#10-media--uploads):
- `POST /api/cloudinary/video-signature` | `POST /api/cloudinary/image-signature` | `POST /api/cloudinary/material-signature`
- `POST /api/materials/upload`
