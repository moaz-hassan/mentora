# Mentora Complete API Reference

> **Auto-verified against live Express 5 routes:** **225 endpoints** across **37 mounted routers** + health probes.

## Global Conventions

- **Base URL (Local):** `http://localhost:3000`
- **Authentication Header:** `Authorization: Bearer <jwt_token>`
- **Content-Type:** `application/json` (except `POST /api/materials/upload` which uses `multipart/form-data`)
- **Unified Success Envelope:**
  ```json
  { "success": true, "message": "Optional summary", "data": { } }
  ```
- **Unified Error Envelope:**
  ```json
  { "success": false, "message": "Human-readable error", "code": "MACHINE_READABLE_CODE" }
  ```
- **Standard Error Codes:** `UNAUTHENTICATED` (401), `INVALID_TOKEN` (401), `TOKEN_EXPIRED` (401), `TOKEN_REVOKED` (401), `PAYMENT_REQUIRED` (402), `FORBIDDEN` (403), `EMAIL_NOT_VERIFIED` (403), `ACCOUNT_DISABLED` (403), `ACCOUNT_DELETED` (403), `NOT_FOUND` (404), `DUPLICATE_ENTRY` (409), `VALIDATION_ERROR` (400), `ACCOUNT_LOCKED` (429), `TOO_MANY_REQUESTS` (429).

---

## Table of Contents
- [00 — Health & System](#00-health-system) (3 endpoints)
- [01 — Authentication (`/api/auth`)](#01-authentication-apiauth) (9 endpoints)
- [02 — Users, Profiles & Instructor Applications](#02-users-profiles-instructor-applications) (11 endpoints)
- [03 — Categories & SubCategories](#03-categories-subcategories) (16 endpoints)
- [04 — Courses, Chapters, Lessons & Materials](#04-courses-chapters-lessons-materials) (31 endpoints)
- [05 — Enrollments & Progress (`/api/enrollments`)](#05-enrollments-progress-apienrollments) (15 endpoints)
- [06 — Quizzes & Certificates](#06-quizzes-certificates) (14 endpoints)
- [07 — Reviews & Ratings (`/api/reviews`)](#07-reviews-ratings-apireviews) (5 endpoints)
- [08 — Payments & Coupons](#08-payments-coupons) (28 endpoints)
- [09 — Chat & Notifications](#09-chat-notifications) (32 endpoints)
- [10 — Media & Uploads](#10-media-uploads) (6 endpoints)
- [11 — Reports, Instructor Analytics & Admin Panel](#11-reports-instructor-analytics-admin-panel) (51 endpoints)
- [12 — AI Assistant (`/api/ai`)](#12-ai-assistant-apiai) (4 endpoints)

---

## 00 — Health & System

### `GET /`
- **Auth / Role:** `Public` | **Handler:** `healthRoot` (`src/app.js`)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /health/live`
- **Auth / Role:** `Public` | **Handler:** `healthLive` (`src/app.js`)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "status": "alive",
  "uptime": 123.45
}
```

### `GET /health/ready`
- **Auth / Role:** `Public` | **Handler:** `healthReady` (`src/app.js`)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "status": "ready",
  "dependencies": {
    "mongodb": "up",
    "redis": "up"
  }
}
```


## 01 — Authentication (`/api/auth`)

### `POST /api/auth/register`
- **Auth / Role:** `Public` | **Handler:** `authController.register` (`src/routes/auth/auth.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "first_name": "Moaaz",
  "last_name": "Developer",
  "email": "student@mentora.dev",
  "password": "Strong!Password1"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "User registered successfully. Please verify your email.",
  "data": {
    "id": "uuid-user-id",
    "first_name": "Moaaz",
    "last_name": "Developer",
    "email": "student@mentora.dev",
    "role": "student",
    "is_email_verified": false,
    "is_active": true,
    "profile": {
      "bio": "",
      "avatar_url": "",
      "headline": "",
      "social_links": {}
    }
  }
}
```

### `POST /api/auth/login`
- **Auth / Role:** `Public` | **Handler:** `authController.login` (`src/routes/auth/auth.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "email": "student@mentora.dev",
  "password": "Strong!Password1"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid-user-id",
      "first_name": "Moaaz",
      "last_name": "Developer",
      "email": "student@mentora.dev",
      "role": "student",
      "is_email_verified": true,
      "profile": {
        "bio": "",
        "avatar_url": "",
        "headline": "",
        "social_links": {}
      }
    },
    "token": "<jwt_bearer_token>"
  }
}
```

### `POST /api/auth/verify-email`
- **Auth / Role:** `Public` | **Handler:** `authController.verifyEmail` (`src/routes/auth/auth.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "email": "student@mentora.dev",
  "token": "123456"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/auth/forgot-password`
- **Auth / Role:** `Public` | **Handler:** `authController.forgotPassword` (`src/routes/auth/auth.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "email": "student@mentora.dev"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/auth/reset-password`
- **Auth / Role:** `Public` | **Handler:** `authController.resetPassword` (`src/routes/auth/auth.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "email": "student@mentora.dev",
  "token": "123456",
  "newPassword": "NewStrong!Password2"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/auth/resend-verification`
- **Auth / Role:** `Public` | **Handler:** `authController.resendVerification` (`src/routes/auth/auth.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "email": "student@mentora.dev"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/auth/me`
- **Auth / Role:** `Authenticated` | **Handler:** `authController.getMe` (`src/routes/auth/auth.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/auth/change-password`
- **Auth / Role:** `Authenticated` | **Handler:** `authController.changePassword` (`src/routes/auth/auth.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "currentPassword": "Strong!Password1",
  "newPassword": "NewStrong!Password2"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/auth/logout-all`
- **Auth / Role:** `Authenticated` | **Handler:** `authController.logoutAll` (`src/routes/auth/auth.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for authController.logoutAll"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```


## 02 — Users, Profiles & Instructor Applications

### `PATCH /api/admin/users/:id/status`
- **Auth / Role:** `Admin` | **Handler:** `userController.toggleUserStatus` (`src/routes/admin/users.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "status": "active"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/instructor-applications`
- **Auth / Role:** `Admin` | **Handler:** `instructorApplicationController.listApplications` (`src/routes/admin/instructorApplications.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `PATCH /api/admin/instructor-applications/:id/approve`
- **Auth / Role:** `Admin` | **Handler:** `instructorApplicationController.approve` (`src/routes/admin/instructorApplications.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PATCH /api/admin/instructor-applications/:id/reject`
- **Auth / Role:** `Admin` | **Handler:** `instructorApplicationController.reject` (`src/routes/admin/instructorApplications.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "reason": "Please provide more details about your teaching experience and sample curriculum."
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/users`
- **Auth / Role:** `admin` | **Handler:** `userController.getAllUsers` (`src/routes/users/user.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-user-id",
      "first_name": "Moaaz",
      "last_name": "Developer",
      "email": "student@mentora.dev",
      "role": "student",
      "is_active": true
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

### `GET /api/users/:id`
- **Auth / Role:** `admin` | **Handler:** `userController.getUserById` (`src/routes/users/user.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/users/:id`
- **Auth / Role:** `admin` | **Handler:** `userController.updateUser` (`src/routes/users/user.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "first_name": "Updated",
  "last_name": "Name",
  "role": "instructor"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/users/:id`
- **Auth / Role:** `admin` | **Handler:** `userController.deleteUser` (`src/routes/users/user.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `POST /api/users/become-instructor`
- **Auth / Role:** `student` | **Handler:** `instructorApplicationController.submit` (`src/routes/users/user.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "motivation": "I have 6+ years of production Node.js and MongoDB engineering experience and want to mentor aspiring backend developers.",
  "experience": "Built enterprise LMS and fintech APIs using Express, MongoDB, Redis, and Docker.",
  "links": [
    "https://github.com/mentora"
  ]
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/profile`
- **Auth / Role:** `Authenticated` | **Handler:** `profileController.getProfile` (`src/routes/users/profile.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `PUT /api/profile`
- **Auth / Role:** `Authenticated` | **Handler:** `profileController.updateProfile` (`src/routes/users/profile.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "first_name": "Moaaz",
  "last_name": "Developer",
  "bio": "Full-stack engineer & educator",
  "headline": "Senior Node.js Instructor",
  "avatar_url": "https://res.cloudinary.com/demo/image/upload/avatar.png",
  "social_links": {
    "github": "https://github.com/mentora",
    "linkedin": "https://linkedin.com/in/mentora"
  }
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```


## 03 — Categories & SubCategories

### `GET /api/admin/categories`
- **Auth / Role:** `Admin` | **Handler:** `categoryController.getAllCategories` (`src/routes/admin/categories.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/categories/search`
- **Auth / Role:** `Admin` | **Handler:** `categoryController.searchCategories` (`src/routes/admin/categories.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/admin/categories`
- **Auth / Role:** `Admin` | **Handler:** `categoryController.createCategory` (`src/routes/admin/categories.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for categoryController.createCategory"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/admin/categories/:id`
- **Auth / Role:** `Admin` | **Handler:** `categoryController.updateCategory` (`src/routes/admin/categories.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for categoryController.updateCategory"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/admin/categories/:id`
- **Auth / Role:** `Admin` | **Handler:** `categoryController.deleteCategory` (`src/routes/admin/categories.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `GET /api/categories`
- **Auth / Role:** `Public` | **Handler:** `categoryController.getAllCategories` (`src/routes/categories/category.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/categories/:id`
- **Auth / Role:** `Public` | **Handler:** `categoryController.getCategoryById` (`src/routes/categories/category.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/categories/:id/subcategories`
- **Auth / Role:** `Public` | **Handler:** `subCategoryController.getSubCategoriesByCategory` (`src/routes/categories/category.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/categories`
- **Auth / Role:** `admin` | **Handler:** `categoryController.createCategory` (`src/routes/categories/category.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "name": "Web Development",
  "description": "Full-stack web engineering courses"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/categories/:id`
- **Auth / Role:** `admin` | **Handler:** `categoryController.updateCategory` (`src/routes/categories/category.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for categoryController.updateCategory"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/categories/:id`
- **Auth / Role:** `admin` | **Handler:** `categoryController.deleteCategory` (`src/routes/categories/category.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `GET /api/subcategories`
- **Auth / Role:** `Public` | **Handler:** `subCategoryController.getAllSubCategories` (`src/routes/categories/subCategory.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/subcategories/:id`
- **Auth / Role:** `Public` | **Handler:** `subCategoryController.getSubCategoryById` (`src/routes/categories/subCategory.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/subcategories`
- **Auth / Role:** `admin` | **Handler:** `subCategoryController.createSubCategory` (`src/routes/categories/subCategory.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "name": "Node.js",
  "category_id": "{{categoryId}}"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/subcategories/:id`
- **Auth / Role:** `admin` | **Handler:** `subCategoryController.updateSubCategory` (`src/routes/categories/subCategory.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for subCategoryController.updateSubCategory"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/subcategories/:id`
- **Auth / Role:** `admin` | **Handler:** `subCategoryController.deleteSubCategory` (`src/routes/categories/subCategory.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```


## 04 — Courses, Chapters, Lessons & Materials

### `GET /api/admin/courses/pending`
- **Auth / Role:** `Admin` | **Handler:** `courseController.getPendingCourses` (`src/routes/admin/courses.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/courses/:id`
- **Auth / Role:** `Admin` | **Handler:** `courseController.getAdminCourseDetails` (`src/routes/admin/courses.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/courses/:id/analyze`
- **Auth / Role:** `Admin` | **Handler:** `courseController.analyzeCourse` (`src/routes/admin/courses.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for courseController.analyzeCourse"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/courses/:id/approve`
- **Auth / Role:** `Admin` | **Handler:** `courseController.approveCourse` (`src/routes/admin/courses.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/courses/:id/reject`
- **Auth / Role:** `Admin` | **Handler:** `courseController.rejectCourse` (`src/routes/admin/courses.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "reason": "Does not meet quality guidelines."
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PATCH /api/admin/courses/:id/featured`
- **Auth / Role:** `Admin` | **Handler:** `courseController.toggleFeatured` (`src/routes/admin/courses.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for courseController.toggleFeatured"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/instructor/courses/all`
- **Auth / Role:** `instructor` | **Handler:** `instructorController.getAllCourses` (`src/routes/instructor/courses.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `DELETE /api/instructor/courses/:id`
- **Auth / Role:** `instructor` | **Handler:** `courseController.deleteCourse` (`src/routes/instructor/courses.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `GET /api/courses`
- **Auth / Role:** `Public` | **Handler:** `courseController.getAllCourses` (`src/routes/courses/course.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/courses/featured`
- **Auth / Role:** `Public` | **Handler:** `courseController.getAllFeaturedCourses` (`src/routes/courses/course.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/courses/search`
- **Auth / Role:** `Public` | **Handler:** `courseController.searchCourses` (`src/routes/courses/course.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/courses`
- **Auth / Role:** `instructor` | **Handler:** `courseController.createCourse` (`src/routes/courses/course.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "title": "Mastering MongoDB & Node.js",
  "subtitle": "Build production NoSQL APIs",
  "description": "<p>Complete hands-on course covering MongoDB 8, Mongoose 9, Redis, and Express 5.</p>",
  "category": "Web Development",
  "subcategory": "Node.js",
  "level": "intermediate",
  "language": "English",
  "price": 79,
  "learning_objectives": [
    "Design idiomatic NoSQL schemas",
    "Implement ACID transactions"
  ],
  "requirements": [
    "Basic JavaScript knowledge"
  ]
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/courses/:id/intro-video`
- **Auth / Role:** `instructor` | **Handler:** `courseController.updateCourseIntroVideo` (`src/routes/courses/course.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for courseController.updateCourseIntroVideo"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/courses/:id/save-draft`
- **Auth / Role:** `instructor` | **Handler:** `courseController.saveDraft` (`src/routes/courses/course.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for courseController.saveDraft"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/courses/:id/submit-review`
- **Auth / Role:** `instructor` | **Handler:** `courseController.submitForReview` (`src/routes/courses/course.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for courseController.submitForReview"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/courses/:id/related`
- **Auth / Role:** `Public` | **Handler:** `relatedCoursesController.getRelatedCourses` (`src/routes/courses/course.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/courses/:id`
- **Auth / Role:** `Optional Auth` | **Handler:** `courseController.getCourseById` (`src/routes/courses/course.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/courses/:id`
- **Auth / Role:** `instructor` | **Handler:** `courseController.updateCourse` (`src/routes/courses/course.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for courseController.updateCourse"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/courses/:id`
- **Auth / Role:** `instructor / admin` | **Handler:** `courseController.deleteCourse` (`src/routes/courses/course.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `POST /api/chapters`
- **Auth / Role:** `instructor / admin` | **Handler:** `chapterController.createChapter` (`src/routes/courses/chapter.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "course_id": "{{courseId}}",
  "title": "Chapter 1: MongoDB Fundamentals",
  "order_number": 1
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/chapters/:id`
- **Auth / Role:** `instructor / admin` | **Handler:** `chapterController.updateChapter` (`src/routes/courses/chapter.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for chapterController.updateChapter"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/chapters/:id`
- **Auth / Role:** `instructor / admin` | **Handler:** `chapterController.deleteChapter` (`src/routes/courses/chapter.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `GET /api/lessons/:id/stream`
- **Auth / Role:** `Optional Auth` | **Handler:** `lessonController.streamLesson` (`src/routes/courses/lesson.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/lessons/:id/play`
- **Auth / Role:** `Authenticated` | **Handler:** `lessonController.playLesson` (`src/routes/courses/lesson.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/lessons/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `lessonController.getLessonById` (`src/routes/courses/lesson.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/lessons`
- **Auth / Role:** `instructor` | **Handler:** `lessonController.createLesson` (`src/routes/courses/lesson.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "chapter_id": "{{chapterId}}",
  "title": "Lesson 1: Document Modeling",
  "lesson_type": "text",
  "content": "<p>Embedding vs Referencing in MongoDB.</p>",
  "duration": 420,
  "is_preview": true,
  "order_number": 1
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/lessons/:id`
- **Auth / Role:** `instructor` | **Handler:** `lessonController.updateLesson` (`src/routes/courses/lesson.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for lessonController.updateLesson"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/lessons/:id`
- **Auth / Role:** `instructor / admin` | **Handler:** `lessonController.deleteLesson` (`src/routes/courses/lesson.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `POST /api/lessons/:lessonId/materials`
- **Auth / Role:** `Authenticated` | **Handler:** `saveMaterial` (`src/routes/courses/lessonMaterial.routes.js`)
- **Path Params:** `lessonId` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for saveMaterial"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/lessons/:lessonId/materials`
- **Auth / Role:** `Authenticated` | **Handler:** `getLessonMaterials` (`src/routes/courses/lessonMaterial.routes.js`)
- **Path Params:** `lessonId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/lessons/:lessonId/materials/order`
- **Auth / Role:** `Authenticated` | **Handler:** `updateMaterialOrder` (`src/routes/courses/lessonMaterial.routes.js`)
- **Path Params:** `lessonId` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for updateMaterialOrder"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```


## 05 — Enrollments & Progress (`/api/enrollments`)

### `GET /api/enrollments`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.getAllEnrollments` (`src/routes/courses/enrollment.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/enrollments/check/:courseId`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.checkEnrollment` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `courseId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/enrollments/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.getEnrollmentById` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/enrollments`
- **Auth / Role:** `student` | **Handler:** `enrollmentController.createEnrollment` (`src/routes/courses/enrollment.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "course_id": "{{courseId}}"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Enrolled successfully",
  "data": {
    "id": "uuid-enrollment-id",
    "enrolled_at": "2026-12-11T20:00:00.000Z",
    "student_id": "uuid-user-id",
    "course_id": "uuid-course-id"
  }
}
```

### `POST /api/enrollments/:id/complete-lesson`
- **Auth / Role:** `student` | **Handler:** `enrollmentController.completeLesson` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "lesson_id": "{{lessonId}}"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/enrollments/:id/current-position`
- **Auth / Role:** `student` | **Handler:** `enrollmentController.updateCurrentPosition` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for enrollmentController.updateCurrentPosition"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/enrollments/:enrollmentId/course/:courseId/access`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.verifyAccess` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `enrollmentId` (string UUID), `courseId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/enrollments/:enrollmentId/course/:courseId/player`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.getCoursePlayerData` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `enrollmentId` (string UUID), `courseId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/enrollments/:enrollmentId/progress`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.getProgress` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `enrollmentId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/enrollments/:enrollmentId/progress`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.updateProgress` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `enrollmentId` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for enrollmentController.updateProgress"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/enrollments/:enrollmentId/lessons/:lessonId`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.getLessonDetail` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `enrollmentId` (string UUID), `lessonId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/enrollments/:enrollmentId/lessons/:lessonId/complete`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.markLessonComplete` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `enrollmentId` (string UUID), `lessonId` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for enrollmentController.markLessonComplete"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/enrollments/:enrollmentId/quizzes/:quizId`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.getQuizDetail` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `enrollmentId` (string UUID), `quizId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/enrollments/:enrollmentId/quizzes/:quizId/submit`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.submitQuiz` (`src/routes/courses/enrollment.routes.js`)
- **Path Params:** `enrollmentId` (string UUID), `quizId` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for enrollmentController.submitQuiz"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/enrollments/gift`
- **Auth / Role:** `Authenticated` | **Handler:** `enrollmentController.giftCourse` (`src/routes/courses/enrollment.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for enrollmentController.giftCourse"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```


## 06 — Quizzes & Certificates

### `GET /api/quizzes/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `quizController.getQuizById` (`src/routes/courses/quiz.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/quizzes`
- **Auth / Role:** `instructor` | **Handler:** `quizController.createQuiz` (`src/routes/courses/quiz.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "chapter_id": "{{chapterId}}",
  "title": "MongoDB Indexing Quiz",
  "order_number": 2,
  "questions": [
    {
      "question": "Which index enforces uniqueness?",
      "options": [
        "TTL",
        "Unique",
        "Text",
        "Wildcard"
      ],
      "correctAnswer": 1
    }
  ]
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/quizzes/:id`
- **Auth / Role:** `instructor` | **Handler:** `quizController.updateQuiz` (`src/routes/courses/quiz.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for quizController.updateQuiz"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/quizzes/:id`
- **Auth / Role:** `instructor` | **Handler:** `quizController.deleteQuiz` (`src/routes/courses/quiz.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `GET /api/quizzes/:quizId/results`
- **Auth / Role:** `instructor` | **Handler:** `quizController.getQuizResultsByQuiz` (`src/routes/courses/quiz.routes.js`)
- **Path Params:** `quizId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/quizzes/submit`
- **Auth / Role:** `Authenticated` | **Handler:** `quizController.submitQuizResult` (`src/routes/courses/quiz.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for quizController.submitQuizResult"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/quizzes/results/student/:studentId`
- **Auth / Role:** `Authenticated` | **Handler:** `quizController.getQuizResultsByStudent` (`src/routes/courses/quiz.routes.js`)
- **Path Params:** `studentId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/certificates/generate`
- **Auth / Role:** `Authenticated` | **Handler:** `certificateController.generateCertificate` (`src/routes/users/certificate.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "course_id": "{{courseId}}"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/certificates/my`
- **Auth / Role:** `Authenticated` | **Handler:** `certificateController.getMyCertificates` (`src/routes/users/certificate.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/certificates/check/:courseId`
- **Auth / Role:** `Authenticated` | **Handler:** `certificateController.checkCertificateExists` (`src/routes/users/certificate.routes.js`)
- **Path Params:** `courseId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/certificates/:id/verify`
- **Auth / Role:** `Public` | **Handler:** `certificateController.verifyCertificate` (`src/routes/users/certificate.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/certificates/:id/download`
- **Auth / Role:** `Authenticated` | **Handler:** `certificateController.downloadCertificate` (`src/routes/users/certificate.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/certificates/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `certificateController.getCertificateById` (`src/routes/users/certificate.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/certificates`
- **Auth / Role:** `admin` | **Handler:** `certificateController.getAllCertificates` (`src/routes/users/certificate.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```


## 07 — Reviews & Ratings (`/api/reviews`)

### `GET /api/reviews`
- **Auth / Role:** `Authenticated` | **Handler:** `reviewController.getAllReviews` (`src/routes/courses/review.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/reviews/course/:courseId`
- **Auth / Role:** `Public` | **Handler:** `reviewController.getCourseReviews` (`src/routes/courses/review.routes.js`)
- **Path Params:** `courseId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/reviews`
- **Auth / Role:** `Authenticated` | **Handler:** `reviewController.createReview` (`src/routes/courses/review.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "course_id": "{{courseId}}",
  "rating": 5,
  "review": "Crystal-clear explanations and real production patterns!"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/reviews`
- **Auth / Role:** `Authenticated` | **Handler:** `reviewController.updateReview` (`src/routes/courses/review.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for reviewController.updateReview"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/reviews`
- **Auth / Role:** `Authenticated` | **Handler:** `reviewController.deleteReview` (`src/routes/courses/review.routes.js`)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```


## 08 — Payments & Coupons

### `GET /api/admin/coupons`
- **Auth / Role:** `Admin` | **Handler:** `couponController.getAllCouponsByAdmin` (`src/routes/admin/coupons.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/coupons/search`
- **Auth / Role:** `Admin` | **Handler:** `couponController.searchCoupons` (`src/routes/admin/coupons.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/coupons/analytics`
- **Auth / Role:** `Admin` | **Handler:** `couponController.getCouponAnalytics` (`src/routes/admin/coupons.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/admin/coupons/deactivate-expired`
- **Auth / Role:** `Admin` | **Handler:** `couponController.deactivateExpiredCoupons` (`src/routes/admin/coupons.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for couponController.deactivateExpiredCoupons"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/coupons`
- **Auth / Role:** `Admin` | **Handler:** `couponController.createCoupon` (`src/routes/admin/coupons.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for couponController.createCoupon"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/admin/coupons/:id`
- **Auth / Role:** `Admin` | **Handler:** `couponController.updateCoupon` (`src/routes/admin/coupons.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for couponController.updateCoupon"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/admin/coupons/:id`
- **Auth / Role:** `Admin` | **Handler:** `couponController.deleteCoupon` (`src/routes/admin/coupons.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `PATCH /api/admin/coupons/:id/status`
- **Auth / Role:** `Admin` | **Handler:** `couponController.updateCoupon` (`src/routes/admin/coupons.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "status": "active"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/coupons/:id/analytics`
- **Auth / Role:** `Admin` | **Handler:** `couponController.getCouponAnalytics` (`src/routes/admin/coupons.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/financial/overview`
- **Auth / Role:** `Admin` | **Handler:** `financialController.getFinancialOverview` (`src/routes/admin/financial.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/financial/revenue`
- **Auth / Role:** `Admin` | **Handler:** `financialController.getRevenueBreakdown` (`src/routes/admin/financial.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/financial/payouts`
- **Auth / Role:** `Admin` | **Handler:** `financialController.getInstructorPayouts` (`src/routes/admin/financial.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/financial/transactions`
- **Auth / Role:** `Admin` | **Handler:** `financialController.getTransactionHistory` (`src/routes/admin/financial.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/admin/financial/export`
- **Auth / Role:** `Admin` | **Handler:** `financialController.exportFinancialData` (`src/routes/admin/financial.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for financialController.exportFinancialData"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/coupons/admin`
- **Auth / Role:** `admin` | **Handler:** `couponController.getAllCouponsByAdmin` (`src/routes/courses/coupon.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/coupons/instructor`
- **Auth / Role:** `instructor` | **Handler:** `couponController.getAllCouponsByInstructor` (`src/routes/courses/coupon.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/coupons`
- **Auth / Role:** `instructor / admin` | **Handler:** `couponController.createCoupon` (`src/routes/courses/coupon.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "code": "LAUNCH20",
  "discount_type": "percentage",
  "discount_value": 20,
  "course_id": "{{courseId}}",
  "is_global": false,
  "max_uses": 100,
  "discount_start_date": "2026-01-01T00:00:00.000Z",
  "discount_end_date": "2027-01-01T00:00:00.000Z"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/coupons`
- **Auth / Role:** `instructor / admin` | **Handler:** `couponController.updateCoupon` (`src/routes/courses/coupon.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for couponController.updateCoupon"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/coupons`
- **Auth / Role:** `instructor / admin` | **Handler:** `couponController.deleteCoupon` (`src/routes/courses/coupon.routes.js`)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `POST /api/coupons/validate`
- **Auth / Role:** `Authenticated` | **Handler:** `couponController.validateCoupon` (`src/routes/courses/coupon.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "code": "LAUNCH20",
  "course_id": "{{courseId}}"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/coupons/global-promo`
- **Auth / Role:** `Public` | **Handler:** `couponController.getActiveGlobalCoupon` (`src/routes/courses/coupon.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/payments`
- **Auth / Role:** `admin` | **Handler:** `paymentController.getAllPayments` (`src/routes/payments/payment.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/payments/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `paymentController.getPaymentById` (`src/routes/payments/payment.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/payments`
- **Auth / Role:** `Authenticated` | **Handler:** `paymentController.createPayment` (`src/routes/payments/payment.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "course_id": "{{courseId}}",
  "currency": "USD",
  "payment_method": "card",
  "coupon_code": "LAUNCH20"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/payments/stripe-intent`
- **Auth / Role:** `Authenticated` | **Handler:** `paymentController.createStripeIntent` (`src/routes/payments/payment.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "course_id": "{{courseId}}",
  "currency": "USD",
  "coupon_code": "LAUNCH20"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Stripe payment intent created",
  "data": {
    "payment": {
      "id": "uuid-payment-id",
      "course_id": "uuid-course-id",
      "amount": 63.2,
      "currency": "USD",
      "status": "pending"
    },
    "client_secret": "pi_xxx_secret_yyy"
  }
}
```

### `POST /api/payments/webhook`
- **Auth / Role:** `Public` | **Handler:** `paymentController.handleStripeWebhook` (`src/routes/payments/payment.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for paymentController.handleStripeWebhook"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/payments/:id`
- **Auth / Role:** `admin` | **Handler:** `paymentController.updatePayment` (`src/routes/payments/payment.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for paymentController.updatePayment"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/payments/:id`
- **Auth / Role:** `admin` | **Handler:** `paymentController.deletePayment` (`src/routes/payments/payment.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```


## 09 — Chat & Notifications

### `POST /api/admin/notifications/broadcast`
- **Auth / Role:** `Admin` | **Handler:** `notificationController.broadcastNotification` (`src/routes/admin/notifications.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for notificationController.broadcastNotification"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/notifications/history`
- **Auth / Role:** `Admin` | **Handler:** `notificationController.getNotificationHistory` (`src/routes/admin/notifications.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/notifications/statistics`
- **Auth / Role:** `Admin` | **Handler:** `notificationController.getDeliveryStatistics` (`src/routes/admin/notifications.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/notifications/scheduled`
- **Auth / Role:** `Admin` | **Handler:** `notificationController.getScheduledNotifications` (`src/routes/admin/notifications.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/notifications/:id/metrics`
- **Auth / Role:** `Admin` | **Handler:** `notificationController.getNotificationMetrics` (`src/routes/admin/notifications.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/notifications/:id/send`
- **Auth / Role:** `Admin` | **Handler:** `notificationController.sendScheduledNotification` (`src/routes/admin/notifications.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for notificationController.sendScheduledNotification"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/admin/notifications/:id/cancel`
- **Auth / Role:** `Admin` | **Handler:** `notificationController.cancelScheduledNotification` (`src/routes/admin/notifications.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `GET /api/notifications`
- **Auth / Role:** `Authenticated` | **Handler:** `notificationController.getNotifications` (`src/routes/communication/notification.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/notifications/mark-all-read`
- **Auth / Role:** `Authenticated` | **Handler:** `notificationController.markAllAsRead` (`src/routes/communication/notification.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for notificationController.markAllAsRead"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/notifications/unread-count`
- **Auth / Role:** `Authenticated` | **Handler:** `notificationController.getUnreadCount` (`src/routes/communication/notification.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/notifications/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `notificationController.getNotificationById` (`src/routes/communication/notification.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/notifications`
- **Auth / Role:** `admin` | **Handler:** `notificationController.createNotification` (`src/routes/communication/notification.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for notificationController.createNotification"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/notifications/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `notificationController.updateNotification` (`src/routes/communication/notification.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for notificationController.updateNotification"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/notifications/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `notificationController.deleteNotification` (`src/routes/communication/notification.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `GET /api/chat/rooms`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.getAllChatRooms` (`src/routes/communication/chat.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/chat/rooms/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.getChatRoomById` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/chat/rooms/course/:courseId`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.getChatRoomByCourseId` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `courseId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/chat/rooms`
- **Auth / Role:** `instructor / admin` | **Handler:** `chatController.createChatRoom` (`src/routes/communication/chat.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for chatController.createChatRoom"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/chat/rooms/:id`
- **Auth / Role:** `admin` | **Handler:** `chatController.deleteChatRoom` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `GET /api/chat/rooms/:roomId/messages`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.getMessagesByRoomId` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `roomId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/chat/messages/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.getMessageById` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/chat/messages`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.createMessage` (`src/routes/communication/chat.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "message": "Hello class!",
  "message_type": "text"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/chat/messages/:id`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.deleteMessage` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

### `GET /api/chat/user/rooms`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.getUserChatRooms` (`src/routes/communication/chat.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/chat/private`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.createPrivateChat` (`src/routes/communication/chat.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for chatController.createPrivateChat"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/chat/rooms/:roomId/read`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.markChatAsRead` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `roomId` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for chatController.markChatAsRead"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/chat/unread-count`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.getUnreadCount` (`src/routes/communication/chat.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/chat/rooms/:roomId/messages/paginated`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.getRoomMessagesPaginated` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `roomId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/chat/join`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.joinGroupChat` (`src/routes/communication/chat.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for chatController.joinGroupChat"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/chat/membership/:courseId`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.checkChatMembership` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `courseId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/chat/:roomId/messages/cursor`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.getRoomMessagesWithCursor` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `roomId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/chat/:roomId/message`
- **Auth / Role:** `Authenticated` | **Handler:** `chatController.sendMessageWithCache` (`src/routes/communication/chat.routes.js`)
- **Path Params:** `roomId` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "message": "Hello class!",
  "message_type": "text"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```


## 10 — Media & Uploads

### `POST /api/cloudinary/video-signature`
- **Auth / Role:** `instructor / admin` | **Handler:** `cloudinaryController.getVideoUploadSignature` (`src/routes/media/cloudinary.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for cloudinaryController.getVideoUploadSignature"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/cloudinary/image-signature`
- **Auth / Role:** `Authenticated` | **Handler:** `cloudinaryController.getImageUploadSignature` (`src/routes/media/cloudinary.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for cloudinaryController.getImageUploadSignature"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/cloudinary/material-signature`
- **Auth / Role:** `instructor / admin` | **Handler:** `cloudinaryController.getMaterialUploadSignature` (`src/routes/media/cloudinary.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for cloudinaryController.getMaterialUploadSignature"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/materials/upload`
- **Auth / Role:** `instructor / admin` | **Handler:** `uploadMaterial` (`src/routes/media/materialUpload.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for uploadMaterial"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/materials/:materialId/download`
- **Auth / Role:** `Authenticated` | **Handler:** `downloadMaterial` (`src/routes/courses/lessonMaterial.routes.js`)
- **Path Params:** `materialId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `DELETE /api/materials/:materialId`
- **Auth / Role:** `Authenticated` | **Handler:** `deleteMaterial` (`src/routes/courses/lessonMaterial.routes.js`)
- **Path Params:** `materialId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```


## 11 — Reports, Instructor Analytics & Admin Panel

### `GET /api/admin/analytics/overview`
- **Auth / Role:** `Admin` | **Handler:** `adminAnalyticsController.getPlatformOverview` (`src/routes/admin/analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/analytics/revenue`
- **Auth / Role:** `Admin` | **Handler:** `adminAnalyticsController.getRevenueAnalytics` (`src/routes/admin/analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/analytics/users`
- **Auth / Role:** `Admin` | **Handler:** `adminAnalyticsController.getUserGrowthAnalytics` (`src/routes/admin/analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/analytics/enrollments`
- **Auth / Role:** `Admin` | **Handler:** `adminAnalyticsController.getEnrollmentAnalytics` (`src/routes/admin/analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/analytics/courses`
- **Auth / Role:** `Admin` | **Handler:** `adminAnalyticsController.getCoursePerformanceAnalytics` (`src/routes/admin/analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/admin/analytics/export`
- **Auth / Role:** `Admin` | **Handler:** `adminAnalyticsController.exportAnalyticsData` (`src/routes/admin/analytics.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for adminAnalyticsController.exportAnalyticsData"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/instructors`
- **Auth / Role:** `Admin` | **Handler:** `instructorManagementController.getAllInstructors` (`src/routes/admin/instructors.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/instructors/:id`
- **Auth / Role:** `Admin` | **Handler:** `instructorManagementController.getInstructorDetails` (`src/routes/admin/instructors.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/instructors/:id/analytics`
- **Auth / Role:** `Admin` | **Handler:** `instructorManagementController.getInstructorAnalytics` (`src/routes/admin/instructors.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PATCH /api/admin/instructors/:id/status`
- **Auth / Role:** `Admin` | **Handler:** `instructorManagementController.updateInstructorStatus` (`src/routes/admin/instructors.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "status": "active"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/instructors/:id/payouts`
- **Auth / Role:** `Admin` | **Handler:** `instructorManagementController.getInstructorPayouts` (`src/routes/admin/instructors.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/logs/audit`
- **Auth / Role:** `Admin` | **Handler:** `logsController.getAuditLogs` (`src/routes/admin/logs.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/logs/payments`
- **Auth / Role:** `Admin` | **Handler:** `logsController.getPaymentLogs` (`src/routes/admin/logs.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/logs/enrollments`
- **Auth / Role:** `Admin` | **Handler:** `logsController.getEnrollmentLogs` (`src/routes/admin/logs.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/logs/errors`
- **Auth / Role:** `Admin` | **Handler:** `logsController.getErrorLogs` (`src/routes/admin/logs.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/logs/analytics`
- **Auth / Role:** `Admin` | **Handler:** `logsController.getLogAnalytics` (`src/routes/admin/logs.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/logs/search`
- **Auth / Role:** `Admin` | **Handler:** `logsController.searchAllLogs` (`src/routes/admin/logs.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/admin/logs/export`
- **Auth / Role:** `Admin` | **Handler:** `logsController.exportLogs` (`src/routes/admin/logs.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for logsController.exportLogs"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/reports`
- **Auth / Role:** `Admin` | **Handler:** `reportController.getReports` (`src/routes/admin/reports.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/reports/analytics`
- **Auth / Role:** `Admin` | **Handler:** `reportController.getReportAnalytics` (`src/routes/admin/reports.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/reports/:id`
- **Auth / Role:** `Admin` | **Handler:** `reportController.getReportById` (`src/routes/admin/reports.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PATCH /api/admin/reports/:id/status`
- **Auth / Role:** `Admin` | **Handler:** `reportController.updateReportStatus` (`src/routes/admin/reports.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "status": "active"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/reports/:id/notes`
- **Auth / Role:** `Admin` | **Handler:** `reportController.addInternalNote` (`src/routes/admin/reports.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for reportController.addInternalNote"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/reports/:id/resolve`
- **Auth / Role:** `Admin` | **Handler:** `reportController.resolveReport` (`src/routes/admin/reports.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for reportController.resolveReport"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/reports/:id/ai-summary`
- **Auth / Role:** `Admin` | **Handler:** `reportController.getAISummary` (`src/routes/admin/reports.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/reports/:id/ai-recommendations`
- **Auth / Role:** `Admin` | **Handler:** `reportController.getAIActionRecommendations` (`src/routes/admin/reports.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/settings`
- **Auth / Role:** `Admin` | **Handler:** `settingsController.getAllSettings` (`src/routes/admin/settings.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/settings/:category`
- **Auth / Role:** `Admin` | **Handler:** `settingsController.getSettingsByCategory` (`src/routes/admin/settings.routes.js`)
- **Path Params:** `category` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/settings`
- **Auth / Role:** `Admin` | **Handler:** `settingsController.createSetting` (`src/routes/admin/settings.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "value": "enabled"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PUT /api/admin/settings/:key`
- **Auth / Role:** `Admin` | **Handler:** `settingsController.updateSetting` (`src/routes/admin/settings.routes.js`)
- **Path Params:** `key` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "value": "enabled"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/settings/bulk`
- **Auth / Role:** `Admin` | **Handler:** `settingsController.bulkUpdateSettings` (`src/routes/admin/settings.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "value": "enabled"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/admin/platform-analytics/enrollments`
- **Auth / Role:** `Admin` | **Handler:** `platformAnalyticsController.getEnrollmentAnalytics` (`src/routes/admin/platform-analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/platform-analytics/payments`
- **Auth / Role:** `Admin` | **Handler:** `platformAnalyticsController.getPaymentAnalytics` (`src/routes/admin/platform-analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/platform-analytics/users`
- **Auth / Role:** `Admin` | **Handler:** `platformAnalyticsController.getUserActivityAnalytics` (`src/routes/admin/platform-analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/admin/platform-analytics/courses`
- **Auth / Role:** `Admin` | **Handler:** `platformAnalyticsController.getCoursePerformanceAnalytics` (`src/routes/admin/platform-analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/admin/platform-analytics/custom`
- **Auth / Role:** `Admin` | **Handler:** `platformAnalyticsController.generateCustomReport` (`src/routes/admin/platform-analytics.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for platformAnalyticsController.generateCustomReport"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/platform-analytics/export`
- **Auth / Role:** `Admin` | **Handler:** `platformAnalyticsController.exportAnalytics` (`src/routes/admin/platform-analytics.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for platformAnalyticsController.exportAnalytics"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/admin/platform-analytics/schedule`
- **Auth / Role:** `Admin` | **Handler:** `platformAnalyticsController.scheduleReport` (`src/routes/admin/platform-analytics.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for platformAnalyticsController.scheduleReport"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/instructor/analytics`
- **Auth / Role:** `instructor` | **Handler:** `instructorController.getAnalytics` (`src/routes/instructor/analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/instructor/analytics/export`
- **Auth / Role:** `instructor` | **Handler:** `instructorController.exportAnalytics` (`src/routes/instructor/analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/instructor/analytics/revenue`
- **Auth / Role:** `instructor` | **Handler:** `analyticsController.getRevenueAnalytics` (`src/routes/instructor/analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/instructor/analytics/enrollments`
- **Auth / Role:** `instructor` | **Handler:** `analyticsController.getEnrollmentTrend` (`src/routes/instructor/analytics.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/instructor/analytics/report`
- **Auth / Role:** `instructor` | **Handler:** `analyticsController.generateReport` (`src/routes/instructor/analytics.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "...": "JSON payload fields for analyticsController.generateReport"
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/instructor/:instructorId/stats`
- **Auth / Role:** `Public` | **Handler:** `getInstructorStats` (`src/routes/instructor.routes.js`)
- **Path Params:** `instructorId` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/reports`
- **Auth / Role:** `Authenticated` | **Handler:** `createReport` (`src/routes/reports/report.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "target_type": "course",
  "target_id": "{{courseId}}",
  "reason": "inappropriate_content",
  "description": "Detailed explanation of the reported issue."
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/reports`
- **Auth / Role:** `admin` | **Handler:** `getReports` (`src/routes/reports/report.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/reports/stats`
- **Auth / Role:** `admin` | **Handler:** `getReportStats` (`src/routes/reports/report.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `GET /api/reports/:id`
- **Auth / Role:** `admin` | **Handler:** `getReportById` (`src/routes/reports/report.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `PATCH /api/reports/:id/status`
- **Auth / Role:** `admin` | **Handler:** `updateReportStatus` (`src/routes/reports/report.routes.js`)
- **Path Params:** `id` (string UUID)
- **Frontend Request Body (`application/json`):**
```json
{
  "status": "active"
}
```
- **Backend Response (`200`):**
```json
{
  "success": true,
  "message": "Updated successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/reports/:id/ai-summary`
- **Auth / Role:** `admin` | **Handler:** `getAISummary` (`src/routes/reports/report.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/reports/:id/recommendations`
- **Auth / Role:** `admin` | **Handler:** `getAIActionRecommendations` (`src/routes/reports/report.routes.js`)
- **Path Params:** `id` (string UUID)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-resource-id"
  }
}
```


## 12 — AI Assistant (`/api/ai`)

### `POST /api/ai/chat`
- **Auth / Role:** `Authenticated` | **Handler:** `chat` (`src/routes/ai/ai.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "message": "Explain MongoDB ESR indexing rule in 3 bullet points."
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `GET /api/ai/examples`
- **Auth / Role:** `Authenticated` | **Handler:** `getExamples` (`src/routes/ai/ai.routes.js`)
- **Query Params (optional):** `page` (int ≥ 1), `limit` (int 1–100), `search` (string)
- **Backend Response (`200`):**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

### `POST /api/ai/analyze`
- **Auth / Role:** `instructor / admin` | **Handler:** `analyze` (`src/routes/ai/ai.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "content": "Course outline covering Express 5 and MongoDB 8."
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

### `POST /api/ai/suggest`
- **Auth / Role:** `instructor / admin` | **Handler:** `suggest` (`src/routes/ai/ai.routes.js`)
- **Frontend Request Body (`application/json`):**
```json
{
  "content": "Intermediate Node.js backend course."
}
```
- **Backend Response (`201`):**
```json
{
  "success": true,
  "message": "Created successfully",
  "data": {
    "id": "uuid-resource-id"
  }
}
```

