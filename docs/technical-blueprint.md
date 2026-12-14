# ApplyAja! — Technical Blueprint

> **Project:** ApplyAja! — Your Early Career Companion
>
> **Tagline:** *Apply, Grow, Connect.*
>
> **Repository:** `github.com/FixingTomorrow/applyaja`
>
> **Document Status:** Final v3.2 — Synced Implementation Reference (aligned with FigCraft `v0.1`)
>
> **Primary Stack:** Laravel 13 (PHP 8.3+), Inertia.js v2, React 19, Tailwind CSS
>
> **Database:** PostgreSQL
>
> **Architecture:** Modular Monolith (Server-Driven SPA with Service-Repository Pattern)

## 1. Project Description

ApplyAja! is a web platform designed for fresh graduates and early-career professionals to organize their job-search journey, manage daily commitments, reflect privately, and exchange experiences with peers through a community feed.

The product emphasizes practical daily routines over automated career assessments. It is **not** an AI career coach, skill-gap analyzer, job-board aggregator, or e-commerce application.

### 1.1 Problem Statement

During the transition from graduation to employment, early-career professionals often manage dozens of job applications, balance daily self-development tasks, record interview notes and personal reflections, and seek peer support. These workflows are typically fragmented across spreadsheets, personal note apps, and disconnected social platforms.

### 1.2 Main Goals

1. **Track applications:** Record submitted job applications (including optional location and interview schedule), maintain an automatic strict-immutable audit trail of status transitions, and store interview notes.
2. **Structure available time:** Organize daily and weekly to-dos with priority levels and due dates.
3. **Capture reflections:** Maintain private diaries, learning journals, and interview preparation notes.
4. **Connect with peers:** Publish community posts and engage in nested discussions with seamless SPA transitions.
5. **Stay informed:** Receive persistent and real-time notifications when another user replies to a comment.
6. **Master production-grade Laravel architecture:** Implement clean separation of concerns using the Service-Repository pattern, Form Requests, Policies, database transactions, Inertia shared state, automated tests, and WebSocket broadcasting.

### 1.3 Intended Users

- **Fresh graduates** actively applying for their first full-time role.
- **Early-career professionals** tracking career progression and sharing industry insights.

## 2. Phased Release Scope (SDLC Strategy)

To prevent scope creep and deliver an immediately usable personal tool, development is structured into three incremental releases rather than building all modules simultaneously:

| Release | Modules Included | Release Objective |
| --- | --- | --- |
| **v0.1 — Personal Core** | Identity (Auth, Password Recovery, Email Verification, Google OAuth, Profile & Security), Dashboard, Job Applications, Application History | Ship a functional personal job-hunting CRM for immediate daily use. |
| **v0.2 — Daily Companion** | Daily/Weekly Planner (`todos`), Private Journal (`journals`) | Consolidate daily schedules and interview preparation notes in one workspace. |
| **v1.0 — Community & Realtime** | Community Feed (`posts`, `comments`), Notifications, Laravel Reverb | Enable peer discussions and real-time reply notifications. |

### 2.1 Core Product Rules

- **Strict Data Isolation:** Private modules (`job_applications`, `todos`, `journals`) must never expose one user's records to another user. Enforced at both the query scope and Laravel Policy layers (returning `403 Forbidden` on unauthorized resource access).
- **Strict Immutable Status Audit Trail:** `application_history` is strictly append-only. Creating or changing an application's status atomically appends a record inside `DB::transaction()`. There is no history-delete or undo endpoint; correcting an accidental status click simply transitions back to the desired status and appends a new audit row.
- **Avatar Priority Fallback:** User profile avatar resolves in order: `avatar_path` (local upload, JPG/PNG/WebP max 2MB) → `google_avatar_url` (synced via Socialite) → deterministic initials monogram (e.g. `FP`).
- **Account Deletion Confirmation:** Deleting an account (`DELETE /profile`) uses a uniform typed confirmation (`DELETE`) for all authenticated accounts — whether email/password, unverified, or Google SSO.
- **Community Visibility (v1.0):** Posts and comments are readable by all authenticated users; updating or deleting content is restricted strictly to its original author.
- **Notification Suppression (v1.0):** A reply notification is dispatched to the author of the parent comment, except when the user replies to their own comment.

### 2.2 Dashboard KPI & Filter Definitions (v0.1)

- **Active Applications (`ACTIVE APPS`):** `status IN ('applied', 'screening', 'interview', 'offering')` — excludes terminal statuses (`hired`, `rejected`, `withdrawn`).
- **Closed / Archived Applications:** `status IN ('hired', 'rejected', 'withdrawn')`.
- **Interviews (`INTERVIEWS`):** `status = 'interview'`. Sub-metric `scheduled soon` counts applications where `status = 'interview' AND interview_at >= NOW()`.
- **Offerings (`OFFERINGS`):** `status = 'offering'`.
- **Response Rate (`RESPONSE RATE`):**
  $$\text{Response Rate} = \frac{\text{COUNT}(\text{status} = \text{'interview'})}{\text{Total Applications}} \times 100\%$$
  Displays `—` when `Total Applications = 0`.
- **Active Interviews Widget:** Queries applications where `status = 'interview'`, ordered by `interview_at ASC NULLS LAST, updated_at DESC`, displaying company, position, scheduled `interview_at` (when set), and plain-text `notes` snippet.
- **Applications List Default Sort & Search:** Defaults to `Last Updated` (`updated_at DESC`), with sort options including `Applied Date` (`applied_at DESC` / `ASC`). Case-insensitive `ILIKE` search matches `company_name`, `position_title`, and `location`.

## 3. Technology Stack & Architecture

| Layer | Technology Choice | Architectural Rationale |
| --- | --- | --- |
| **Backend Framework** | Laravel 13 (PHP 8.3+) | Modern routing, Eloquent ORM, validation, queues, and scheduler out of the box. |
| **Frontend Bridge** | Inertia.js v2 + React 19 + Tailwind CSS | Delivers a responsive SPA experience without REST API boilerplate, CORS configuration, or client-side token management. |
| **Authentication** | Session-based Auth + Email Verification + Password Reset + Laravel Socialite (optional Google OAuth) | Uses encrypted HTTP-only session cookies and built-in CSRF protection, eliminating custom refresh-token rotation tables. |
| **Database** | PostgreSQL | Strong relational integrity, `TIMESTAMPTZ` support, case-insensitive search (`ILIKE`), and composite indexing. |
| **Realtime (v1.0)** | Laravel Reverb + Laravel Echo | First-party WebSocket server integrated natively with Laravel Events and Queues. |
| **Testing** | Pest / PHPUnit | Expressive unit tests for Services and HTTP/Inertia feature assertions (`assertInertia`). |

### 3.1 Request & Data Lifecycle

```text
Browser (React + Inertia Client)
       │
       │ XHR / Inertia Visit (Encrypted Session Cookie + XSRF-TOKEN)
       ▼
Laravel Router (routes/web.php)
       │
       ├──► Middleware (auth, verified, HandleInertiaRequests, Throttle)
       ├──► FormRequest (Input validation & Enum enforcement)
       ├──► Policy (Resource ownership & authorization check -> 403)
       ├──► Controller (Thin HTTP/Inertia boundary)
       ├──► Service Layer (Business logic, orchestration & DB::transaction)
       ├──► Repository Interface ──► Eloquent Repository Implementation
       └──► PostgreSQL Database
                  │
       ┌──────────┘
       ▼
Inertia::render('Page/Component', [ props ]) OR RedirectResponse
```

### 3.2 Service-Repository Layer Responsibilities

1. **Controllers (`app/Http/Controllers`):**
   - Accept validated `FormRequest` objects and invoke `Gate::authorize(...)` / `$this->authorize(...)` via Policies.
   - Delegate all business operations to a `Service` class.
   - Return `Inertia::render(...)` or `RedirectResponse` with flash messages.
   - **Rule:** Controllers must never execute Eloquent queries directly.
2. **Services (`app/Services`):**
   - Encapsulate domain rules, cross-repository orchestration, and `DB::transaction()` boundaries.
   - Dispatch domain events (`afterCommit`) for notifications and real-time broadcasting.
   - Depend on Repository Interfaces rather than concrete Eloquent models.
3. **Repositories (`app/Repositories`):**
   - Divided into `Contracts/` (interfaces) and `Eloquent/` (concrete implementations), bound via `RepositoryServiceProvider` (registered in `bootstrap/providers.php`).
   - Encapsulate query construction, eager loading (`withCount('histories')`, etc.), filtering, and persistence.
   - **Rule:** Define explicit, domain-specific methods per interface (e.g., `paginateForUser`, `findWithHistory`, `getDashboardSummary`) rather than bloated generic base repositories.

### 3.3 Project Directory Structure

```text
applyaja/
├── app/
│   ├── Enums/
│   │   ├── ApplicationStatus.php
│   │   ├── JournalCategory.php
│   │   ├── NotificationType.php
│   │   └── TodoPriority.php
│   ├── Events/
│   │   ├── CommentCreated.php
│   │   └── NotificationCreated.php
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/
│   │   │   │   ├── AuthenticatedSessionController.php
│   │   │   │   ├── EmailVerificationNotificationController.php
│   │   │   │   ├── EmailVerificationPromptController.php
│   │   │   │   ├── NewPasswordController.php
│   │   │   │   ├── PasswordController.php
│   │   │   │   ├── PasswordResetLinkController.php
│   │   │   │   ├── RegisteredUserController.php
│   │   │   │   ├── SocialiteController.php
│   │   │   │   └── VerifyEmailController.php
│   │   │   ├── CommentController.php
│   │   │   ├── DashboardController.php
│   │   │   ├── JobApplicationController.php
│   │   │   ├── JournalController.php
│   │   │   ├── NotificationController.php
│   │   │   ├── PostController.php
│   │   │   ├── ProfileController.php
│   │   │   └── TodoController.php
│   │   ├── Middleware/
│   │   │   └── HandleInertiaRequests.php
│   │   └── Requests/
│   │       ├── Applications/
│   │       ├── Auth/
│   │       ├── Community/
│   │       ├── Journals/
│   │       ├── Planner/
│   │       └── Profile/
│   ├── Models/
│   │   ├── ApplicationHistory.php
│   │   ├── Comment.php
│   │   ├── JobApplication.php
│   │   ├── Journal.php
│   │   ├── Notification.php
│   │   ├── Post.php
│   │   ├── Todo.php
│   │   └── User.php
│   ├── Policies/
│   │   ├── CommentPolicy.php
│   │   ├── JobApplicationPolicy.php
│   │   ├── JournalPolicy.php
│   │   ├── PostPolicy.php
│   │   └── TodoPolicy.php
│   ├── Providers/
│   │   ├── AppServiceProvider.php
│   │   └── RepositoryServiceProvider.php
│   ├── Repositories/
│   │   ├── Contracts/
│   │   │   ├── ApplicationHistoryRepositoryInterface.php
│   │   │   ├── CommentRepositoryInterface.php
│   │   │   ├── JobApplicationRepositoryInterface.php
│   │   │   ├── JournalRepositoryInterface.php
│   │   │   ├── NotificationRepositoryInterface.php
│   │   │   ├── PostRepositoryInterface.php
│   │   │   └── TodoRepositoryInterface.php
│   │   └── Eloquent/
│   │       ├── EloquentApplicationHistoryRepository.php
│   │       ├── EloquentCommentRepository.php
│   │       ├── EloquentJobApplicationRepository.php
│   │       ├── EloquentJournalRepository.php
│   │       ├── EloquentNotificationRepository.php
│   │       ├── EloquentPostRepository.php
│   │       └── EloquentTodoRepository.php
│   └── Services/
│       ├── CommunityService.php
│       ├── JobApplicationService.php
│       ├── JournalService.php
│       ├── NotificationService.php
│       ├── ProfileService.php
│       └── TodoService.php
├── bootstrap/
│   ├── app.php
│   └── providers.php
├── database/
│   ├── factories/
│   ├── migrations/
│   └── seeders/
├── resources/
│   └── js/
│       ├── Components/
│       ├── Layouts/
│       │   ├── AuthenticatedLayout.tsx
│       │   └── GuestLayout.tsx
│       ├── Pages/
│       │   ├── Applications/
│       │   ├── Auth/
│       │   ├── Community/
│       │   ├── Dashboard.tsx
│       │   ├── Errors/
│       │   ├── Journals/
│       │   ├── Notifications/
│       │   ├── Planner/
│       │   └── Profile/
│       └── app.tsx
├── routes/
│   ├── channels.php
│   └── web.php
└── tests/
    ├── Feature/
    └── Unit/
```

## 4. Data Model & ERD

Session persistence is handled natively by Laravel's encrypted `sessions` table, and password resets use `password_reset_tokens`. Domain tables are modeled below:

```mermaid
erDiagram
    USERS ||--o{ JOB_APPLICATIONS : owns
    JOB_APPLICATIONS ||--o{ APPLICATION_HISTORY : records
    USERS ||--o{ TODOS : owns
    USERS ||--o{ JOURNALS : owns
    USERS ||--o{ POSTS : authors
    USERS ||--o{ COMMENTS : authors
    POSTS ||--o{ COMMENTS : contains
    COMMENTS ||--o{ COMMENTS : replies_to
    USERS ||--o{ NOTIFICATIONS : receives

    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password nullable
        varchar google_id nullable
        varchar avatar_path nullable
        text google_avatar_url nullable
        timestamptz email_verified_at nullable
        timestamptz created_at
        timestamptz updated_at
    }
    JOB_APPLICATIONS {
        bigint id PK
        bigint user_id FK
        varchar company_name
        varchar position_title
        varchar location nullable
        text job_url nullable
        varchar status
        date applied_at
        timestamptz interview_at nullable
        text notes nullable
        timestamptz created_at
        timestamptz updated_at
    }
    APPLICATION_HISTORY {
        bigint id PK
        bigint job_application_id FK
        varchar old_status nullable
        varchar new_status
        timestamptz changed_at
    }
    TODOS {
        bigint id PK
        bigint user_id FK
        varchar title
        text description nullable
        date scheduled_for
        timestamptz due_at nullable
        varchar priority
        boolean is_completed
        timestamptz created_at
        timestamptz updated_at
    }
    JOURNALS {
        bigint id PK
        bigint user_id FK
        varchar title
        text content
        varchar category
        timestamptz created_at
        timestamptz updated_at
    }
    POSTS {
        bigint id PK
        bigint author_id FK
        text body
        timestamptz created_at
        timestamptz updated_at
    }
    COMMENTS {
        bigint id PK
        bigint post_id FK
        bigint author_id FK
        bigint parent_comment_id FK nullable
        text body
        timestamptz created_at
        timestamptz updated_at
    }
    NOTIFICATIONS {
        bigint id PK
        bigint recipient_id FK
        bigint actor_id FK
        bigint comment_id FK
        varchar type
        timestamptz read_at nullable
        timestamptz created_at
    }
```

### 4.1 Relationships & Access Rules

| Parent → Child | Cardinality | Foreign Key | Access Control Rule |
| --- | --- | --- | --- |
| `users` → `job_applications` | 1:N | `user_id` (`cascade`) | Owner only (`JobApplicationPolicy`) |
| `job_applications` → `application_history` | 1:N | `job_application_id` (`cascade`) | Inherited via parent application ownership |
| `users` → `todos` | 1:N | `user_id` (`cascade`) | Owner only (`TodoPolicy`) |
| `users` → `journals` | 1:N | `user_id` (`cascade`) | Owner only (`JournalPolicy`) |
| `users` → `posts` | 1:N | `author_id` (`cascade`) | Authenticated read; author-only update/delete |
| `posts` → `comments` | 1:N | `post_id` (`cascade`) | Authenticated read; validated against parent post |
| `users` → `comments` | 1:N | `author_id` (`cascade`) | Author-only update/delete (`CommentPolicy`) |
| `comments` → `comments` | 1:N (Optional) | `parent_comment_id` (`cascade`) | Nullable; parent comment must belong to the same `post_id` |
| `users` → `notifications` | 1:N | `recipient_id` (`cascade`) | Recipient only |

### 4.2 PHP Backed Enums

- **`ApplicationStatus`:** `applied`, `screening`, `interview`, `offering`, `hired`, `rejected`, `withdrawn`
  - Helper groups: `activeStatuses()` = `[applied, screening, interview, offering]`, `closedStatuses()` = `[hired, rejected, withdrawn]`.
- **`TodoPriority`:** `low`, `medium`, `high`
- **`JournalCategory`:** `personal`, `career`, `interview_prep`
- **`NotificationType`:** `comment_reply`

### 4.3 Database Indexes & Transactional Integrity

- **Composite Indexes:**
  - `job_applications(user_id, status, updated_at DESC)` — supports default `Last Updated` sort and status filtering.
  - `job_applications(user_id, status, applied_at DESC)` — supports `Applied Date` sort.
  - `job_applications(user_id, interview_at)` — supports upcoming `scheduled soon` count & `Active Interviews` dashboard widget.
  - `todos(user_id, scheduled_for, is_completed)`
  - `posts(created_at DESC, id DESC)` (supports deterministic cursor pagination)
  - `comments(post_id, created_at ASC, id ASC)`
  - `notifications(recipient_id, read_at, created_at DESC)`
- **Atomic Transactions (`DB::transaction`):**
  - Creating or updating a `JobApplication` status must atomically persist the application record and append an entry to `application_history` (strict immutable, append-only).
  - Creating a reply `Comment` must atomically persist the comment and create a `Notification` for the parent comment's author (when `parent.author_id !== actor_id`) before broadcasting real-time events.

## 5. Web & Inertia Route Contract

All protected workspace routes reside in `routes/web.php` under `middleware(['auth', 'verified'])` (except email verification & profile/logout routes which require `auth`). Global shared props (`auth.user`, `flash.message`, `flash.error`, `unreadNotificationsCount`) are injected via `HandleInertiaRequests`.

| Module | Method & URI | Controller Action | Authorization | Response Type |
| --- | --- | --- | --- | --- |
| **Root** | `GET /` | Redirect to `/dashboard` (auth) or `/login` (guest) | Public | Redirect |
| **Auth (v0.1)** | `GET /login`, `POST /login` | `AuthenticatedSessionController` | Guest (`throttle:login`) | Inertia Page / Redirect |
| | `GET /register`, `POST /register` | `RegisteredUserController` | Guest | Inertia Page / Redirect |
| | `POST /logout` | `AuthenticatedSessionController@destroy` | Authenticated | Redirect to `/login` |
| | `GET /forgot-password`, `POST /forgot-password` | `PasswordResetLinkController` | Guest (`throttle`) | Inertia Page / Redirect |
| | `GET /reset-password/{token}`, `POST /reset-password` | `NewPasswordController` | Guest | Inertia Page / Redirect |
| | `GET /verify-email` | `EmailVerificationPromptController` | Authenticated | Inertia Page / Redirect |
| | `GET /verify-email/{id}/{hash}` | `VerifyEmailController` | Auth + `signed` | Redirect to `/dashboard` |
| | `POST /email/verification-notification` | `EmailVerificationNotificationController` | Auth (`throttle:6,1`) | Redirect back with flash |
| | `GET /auth/google/redirect` | `SocialiteController@redirect` | Guest or Auth (link) | External OAuth Redirect |
| | `GET /auth/google/callback` | `SocialiteController@callback` | Guest or Auth | Redirect to `/dashboard` or `/profile` |
| **Profile (v0.1)** | `GET /profile` | `ProfileController@edit` | Authenticated | `Inertia::render('Profile/Edit')` |
| | `PATCH /profile` *(or `POST` multipart for avatar)* | `ProfileController@update` | Authenticated | Redirect back with flash |
| | `DELETE /profile/avatar` | `ProfileController@resetAvatar` | Authenticated | Redirect back with flash |
| | `PUT /password` | `PasswordController@update` | Authenticated | Redirect back with flash |
| | `DELETE /profile` | `ProfileController@destroy` | Authenticated | Redirect to `/login` |
| **Dashboard (v0.1)** | `GET /dashboard` | `DashboardController@index` | Auth + Verified | `Inertia::render('Dashboard')` |
| **Applications (v0.1)** | `GET /applications` | `JobApplicationController@index` | Auth + Verified | `Inertia::render('Applications/Index')` |
| | `POST /applications` | `JobApplicationController@store` | Auth + Verified | Redirect back with flash |
| | `GET /applications/{application}` | `JobApplicationController@show` | `view` Policy | `Inertia::render('Applications/Show')` |
| | `PATCH /applications/{application}` | `JobApplicationController@update` | `update` Policy | Redirect back with flash |
| | `DELETE /applications/{application}` | `JobApplicationController@destroy` | `delete` Policy | Redirect to `/applications` |
| **Planner (v0.2)** | `GET /todos` | `TodoController@index` | Auth + Verified | `Inertia::render('Planner/Index')` |
| | `POST /todos` | `TodoController@store` | Auth + Verified | Redirect back |
| | `PATCH /todos/{todo}` | `TodoController@update` | `update` Policy | Redirect back |
| | `DELETE /todos/{todo}` | `TodoController@destroy` | `delete` Policy | Redirect back |
| **Journals (v0.2)** | `GET /journals` | `JournalController@index` | Auth + Verified | `Inertia::render('Journals/Index')` |
| | `POST /journals` | `JournalController@store` | Auth + Verified | Redirect back |
| | `GET /journals/{journal}` | `JournalController@show` | `view` Policy | `Inertia::render('Journals/Show')` |
| | `PATCH /journals/{journal}` | `JournalController@update` | `update` Policy | Redirect back |
| | `DELETE /journals/{journal}` | `JournalController@destroy` | `delete` Policy | Redirect to `/journals` |
| **Community (v1.0)** | `GET /community` | `PostController@index` | Auth + Verified | `Inertia::render('Community/Index')` |
| | `POST /community/posts` | `PostController@store` | Auth + Verified (`throttle:60,1`) | Redirect back |
| | `GET /community/posts/{post}` | `PostController@show` | Auth + Verified | `Inertia::render('Community/Show')` |
| | `DELETE /community/posts/{post}` | `PostController@destroy` | `delete` Policy | Redirect to `/community` |
| | `POST /community/posts/{post}/comments` | `CommentController@store` | Auth + Verified (`throttle:60,1`) | Redirect back |
| **Notifications (v1.0)** | `GET /notifications` | `NotificationController@index` | Auth + Verified | `Inertia::render('Notifications/Index')` |
| | `PATCH /notifications/{notification}/read` | `NotificationController@markAsRead` | Recipient check | Redirect back |
| | `PATCH /notifications/read-all` | `NotificationController@markAllRead` | Auth + Verified | Redirect back |

## 6. Vertical-Slice SDLC Roadmap

Each phase must be completed vertically before starting the next module:
**Migration & Model → Policy & FormRequest → Repository Contract & Eloquent Repo → Service → Controller & Route → React Page → Automated Tests.**

| Phase | Deliverable | Core Engineering Focus | Definition of Done |
| --- | --- | --- | --- |
| **Phase 1: Foundation, Auth & Profile** | Laravel 13 + Inertia React setup, PostgreSQL connection, Register/Login/Logout, Password Reset, Email Verification, Google Socialite, Profile & Avatar management | `HandleInertiaRequests`, session regeneration, rate-limited login (`throttle:login`), React `useForm`, `ProfileService` | User can register, verify email, recover password, sign in via email or Google OAuth, manage profile/password/avatar, delete account, and log out; auth & profile feature tests pass. |
| **Phase 2: Job Tracker (v0.1)** | Dashboard KPIs, Applications CRUD (incl. optional `location` & `interview_at`), Active/Closed + status/search filters, strict immutable status audit timeline, `403`/`404` Inertia error pages | `JobApplicationRepository` (`withCount('histories')`), `ApplicationHistoryRepository`, `JobApplicationService` (`DB::transaction`), `JobApplicationPolicy` | User can manage own applications; status changes append history atomically; unauthorized access returns `403`; missing resources return `404`. |
| **Phase 3: Planner & Journal (v0.2)** | Daily/weekly to-do manager and categorized private journal | `TodoService`, `JournalService`, date/category filtering, strict ownership policies | Tasks toggle completion cleanly; journals remain isolated per user. |
| **Phase 4: Community Feed** | Public posts, nested comments/replies, cursor pagination | Eager loading (`with(['author', 'comments.author'])`), `cursorPaginate()`, parent-post integrity check | Multiple users can post and reply; zero N+1 queries; cursor pagination works reliably. |
| **Phase 5: Realtime & Notifications** | Persistent reply notifications + WebSocket live updates | `ShouldBroadcast` (`afterCommit`), Laravel Reverb, private channels (`routes/channels.php`) | Replying creates a DB notification and updates active clients without page reload. |
| **Phase 6: Hardening & Deployment** | Strict Eloquent mode, rate limiting, queue workers, production build | `Model::shouldBeStrict()`, `Supervisor` for queues/Reverb, `npm run build` | All unit and feature tests pass; zero N+1 warnings; deployed and actively used. |

## 7. Quality, Security & Operational Baseline

- **Strict Eloquent Mode:** Enable `Model::shouldBeStrict(! $this->app->isProduction())` inside `AppServiceProvider::boot()` to catch N+1 lazy loading, silently discarded attributes, and missing attributes during local development.
- **Service Unit Testing:** Test Service classes in isolation by mocking Repository Interfaces to verify transaction triggers, strict immutable status transition rules, and notification recipient logic.
- **Feature & Policy Testing:** Exercise HTTP endpoints via Pest/PHPUnit to verify Inertia component rendering (`assertInertia`), validation failures (`422`), and cross-user authorization boundaries (`403`).
- **Input & Output Security:** Validate all Enum fields using `Rule::enum(...)` in `FormRequest` classes (`location`: nullable string max 120; `interview_at`: nullable date; `avatar`: nullable image mimes jpg/png/webp max 2048 KB; account deletion confirmation: `required|in:DELETE`). Rely on React's default JSX escaping for user-generated content (never use `dangerouslySetInnerHTML`); render `notes` as plain text (`whitespace-pre-line`).
- **Anti-Enumeration & Rate Limiting:** Apply `throttle:login` on authentication routes and `throttle:60,1` on verification resend and community post/comment creation endpoints. Return generic authentication failure messages without revealing whether an email exists.
