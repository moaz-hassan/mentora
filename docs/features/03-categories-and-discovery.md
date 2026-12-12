# 03 — Categories & Course Discovery

## 1. Overview & Business Rules
- **Two-Level Taxonomy**: `Category` (`categories`) owns child `SubCategory` (`sub_categories`) documents. Category names are unique (case-insensitive regex lookup guarded with `escapeRegex()`).
- **Weighted Full-Text Search**: `Course` declares a compound MongoDB Text Index (`title: 10, subtitle: 5, description: 1`) with an `escapeRegex()` regex fallback if text search yields no hits.
- **Redis Response Caching**: Public catalog & category read endpoints are cached in Redis with non-blocking `SCAN` + `UNLINK` invalidation whenever admins mutate categories or courses.

---

## 2. Full-Stack File Map

| Layer | Files |
|---|---|
| **Frontend** | `frontend/app/page.js`, `frontend/app/courses/page.js`, `frontend/hooks/courses/useCourseFilters.js`, `frontend/components/courses/FiltersSidebar.jsx`, `frontend/components/courses/SearchBar.jsx`, `frontend/lib/apiCalls/categories/*`, `frontend/lib/apiCalls/courses/getAllCourses.apiCall.js` |
| **Backend Routes & Validators** | `backend/src/routes/categories/category.routes.js`, `subCategory.routes.js`, `backend/src/routes/admin/categories.routes.js`, `backend/src/validators/categories/*` |
| **Backend Controllers & Services** | `backend/src/controllers/categories/*`, `backend/src/services/categories/*`, `backend/src/services/courses/related-courses.service.js` |
| **Repositories, Models & Cache** | `backend/src/repositories/categories/*`, `backend/src/models/categories/*`, `backend/src/caching/cache.manager.js` |

---

## 3. Diagrams

### Discovery, Text Search & Redis Caching Pipeline
![03-categories-and-discovery diagram 1](../diagrams/03-categories-and-discovery-1.svg)

<details>
<summary>View Mermaid Source</summary>

```mermaid
flowchart LR
    U["Student / Visitor (/courses)"] --> FE["CoursesSearchPage (Suspense + useCourseFilters)"]
    FE -->|"GET /api/courses/search?q=&category=&level=&price=&sort="| CACHE{"Redis Cache Check"}
    CACHE -->|"HIT"| RESP["200 JSON (courses + pagination)"]
    CACHE -->|"MISS"| TEXT["MongoDB $text Search (title:10, subtitle:5, desc:1)"]
    TEXT -->|"0 hits"| REGEX["Safe escapeRegex() Fallback"]
    TEXT -->|"Hits"| STORE["Set Redis Cache (TTL 300s)"]
    REGEX --> STORE --> RESP
```

</details>

---

## 4. Key Endpoints Summary
See [API_REFERENCE.md](../api/API_REFERENCE.md#3-categories--subcategories):
- `GET /api/categories` | `GET /api/categories/:id` | `POST /api/categories` | `PUT /api/categories/:id` | `DELETE /api/categories/:id`
- `GET /api/subcategories` | `GET /api/subcategories/category/:categoryId` | `POST /api/subcategories` | `PUT /api/subcategories/:id` | `DELETE /api/subcategories/:id`
- `GET /api/courses/search` | `GET /api/courses/featured` | `GET /api/courses/:id/related`
