# CampusLoop — Project Plan

## 1. Problem Statement
Campus event discovery, seat registration, and attendance tracking in colleges are typically fragmented across messaging groups, static posters, and manual spreadsheets. This causes missed announcements, overbooked seats under concurrent sign-ups, unverified attendance records, and no centralized governance for university administrators.

CampusLoop replaces these ad-hoc tools with a single, role-based web platform and verifiable system of record.

---

## 2. Objectives
1. Centralize campus event discovery with full-text search, category/department filters, and live seat availability.
2. Guarantee zero overbooking via atomic MongoDB capacity enforcement (`$expr: { $lt: ['$registeredCount', '$capacity'] }`) with automatic rollback on failure.
3. Provide real-time attendance check-in (desktop table + mobile `< md` cards), RFC-escaped CSV export, and targeted participant announcements.
4. Enforce strict Role-Based Access Control (RBAC) across `student`, `organizer`, and `admin` portals.
5. Deliver a responsive, dual-theme (`light` / `dark`) interface deployed across Netlify, Render, and MongoDB Atlas.

---

## 3. Target Users
- **Student (`student`):** Discovers campus events, checks department eligibility and seat capacity, registers/cancels seats, views verified attendance history, and receives in-app notifications.
- **Organizer (`organizer`):** Creates and edits events, uploads banners, approves/rejects pending registrations, marks live `present`/`absent` attendance, exports CSV rosters, and broadcasts event announcements.
- **University Administrator (`admin`):** Provisions `organizer` and `admin` accounts, moderates/features events, activates or deactivates user accounts, and monitors platform-wide analytics.

---

## 4. Functional Requirements

| ID | Requirement | Role(s) |
|---|---|---|
| **FR-1** | Public students can register accounts (`POST /api/auth/register`) and sign in (`POST /api/auth/login`) with JWT + HTTP-only cookie persistence. | Public / All |
| **FR-2** | Privileged accounts (`organizer`, `admin`) can only be provisioned by an administrator (`POST /api/users/organizers`). | Admin |
| **FR-3** | Users can browse, search (text index), filter (category, department, status), sort, and paginate approved events (`GET /api/events`). | Public / All |
| **FR-4** | Students can atomically reserve a seat (`POST /api/registrations/:eventId`) if within registration window, eligible by department, and capacity permits; cancellations free the seat (`DELETE /api/registrations/:id`). | Student |
| **FR-5** | Events with `requiresApproval: true` place new registrations in `pending` until an organizer sets `confirmed` or `rejected` (`PATCH /api/registrations/:id/status`). | Organizer, Admin |
| **FR-6** | Organizers can create, edit, and delete/cancel events (`/api/events`) and upload JPEG/PNG/WebP banners up to 5 MB (`POST /api/upload`). | Organizer, Admin |
| **FR-7** | Organizers can mark confirmed participants `present` or `absent` (`PATCH /api/attendance/:registrationId`), view turnout gauges, and export rosters as CSV. | Organizer, Admin |
| **FR-8** | System creates in-app notifications on registration, and organizers can broadcast announcements to event registrants (`POST /api/notifications/announce/:eventId`). | Authenticated / Organizer |
| **FR-9** | Admins can approve/reject events, toggle `isFeatured` (`PATCH /api/events/:id/status`), and activate/deactivate users (`PATCH /api/users/:id/status`). | Admin |
| **FR-10** | Role-specific analytics endpoints (`/api/analytics/public`, `student`, `organizer`, `admin`) power live telemetry gauges and Recharts visualizations. | All |

---

## 5. Non-Functional Requirements
- **Security:** Passwords hashed with `bcryptjs`; JWT signed with `JWT_EXPIRES_IN=7d`; HTTP-only cookie (`campusloop_token`); `helmet` security headers; `cors` origin allowlist (`CLIENT_URL`); `sanitizeBody` stripping `$` and `.` keys against NoSQL injection; `1mb` JSON/URL-encoded body limit; `express-rate-limit` (40 req / 15 min) on `/api/auth/login` and `/api/auth/register`.
- **Responsiveness:** Mobile-first Tailwind CSS v4 layouts; organizer participant check-in switches to compact one-tap cards below the `md` (`768px`) breakpoint; collapsible sidebar + mobile drawer in `DashboardShell`.
- **Performance:** Compound MongoDB indexes on hot query paths (`{ status, date }`, `{ category, department }`, `{ studentId, eventId }`, `{ userId, isRead, createdAt: -1 }`); Next.js 16 Turbopack bundling.
- **Usability:** Dual-mode `light`/`dark` palettes (`next-themes`), `⌘K` Command Palette (`CommandPalette.jsx`), and clear loading/error/success feedback via `react-hot-toast` and inline banners.

---

## 6. Scope & Out-of-Scope
- **In Scope:** Event discovery, atomic registration, approval workflows, attendance marking, CSV export, in-app notifications, role-based analytics, banner upload, and cloud deployment (Netlify + Render + Atlas).
- **Out of Scope (Current Version):** Paid ticketing/payment gateways, email/SMS push gateways, QR-code scanner hardware integration, and persistent cloud object storage (S3/Cloudinary) for Render uploads.

---

## 7. Tech Stack & Justification

| Layer | Choice | One-Line Justification |
|---|---|---|
| **Frontend Framework** | **Next.js 16 (App Router) + React 19** | Provides file-based routing for 21 pages, React component composition, client/server rendering boundaries, and seamless Netlify deployment via `@netlify/plugin-nextjs`. |
| **Styling & Motion** | **Tailwind CSS v4, GSAP, Lenis, Recharts, next-themes** | Enables utility-first Cobalt Precision tokens, smooth scroll/hero animations, accessible data charts, and persistent light/dark theming. |
| **HTTP Client** | **Axios** | Centralizes `withCredentials: true` and Bearer token attachment via request interceptors (`frontend/lib/api.js`). |
| **Backend Runtime** | **Node.js 20+ & Express 4** | Lightweight, modular REST API with clean middleware chaining (`helmet`, `cors`, `auth`, `sanitize`, `errorHandler`). |
| **Validation** | **Zod** | Declarative schema validation (`backend/validators/schemas.js`) with structured field-level error reporting. |
| **Database & ODM** | **MongoDB Atlas & Mongoose 8** | Flexible document schemas for nested event schedules, compound unique indexes, and atomic conditional updates. |
| **Auth & Security** | **JWT, bcryptjs, helmet, cors, express-rate-limit** | Industry-standard stateless/cookie authentication, password hashing, header hardening, and brute-force protection. |

### Why Next.js Is Used for the React.js Requirement
CampusLoop's UI is built with **React 19** components (`EventCard`, `EventForm`, `RadialGauge`, `StatusBadge`, `DashboardShell`, `ProtectedRoute`, `CommandPalette`, and role dashboards). **Next.js 16 (App Router)** serves as the React application framework—handling file-system routing across 21 routes, layout nesting (`app/layout.tsx`, `app/dashboard/layout.jsx`), font optimization (`Space Grotesk`, `IBM Plex Sans`, `JetBrains Mono`), and production bundling for Netlify without changing React's component model.

---

## 8. Frontend Architecture

### Folder Responsibilities (`frontend/`)
- `app/`: Next.js App Router pages and layouts (`layout.tsx`, `globals.css`, public routes, and role-guarded `/dashboard/{student,organizer,admin}/*` routes).
- `components/common/`: Reusable UI & guard primitives (`ProtectedRoute`, `CommandPalette`, `RadialGauge`, `StatusBadge`, `AsciiField`, `CometDialPanel`).
- `components/events/` & `components/forms/`: Domain components (`EventCard`, `EventForm`).
- `components/landing/`: 12-section landing experience (`Hero`, `BeforeAfter`, `RoleCards`, `Philosophy`, `Features`, `HowItWorks`, `Telemetry`, `Categories`, `PortalPreview`, `Trust`, `FAQ`, `FinalCTA`, `SmoothScroll`).
- `components/layout/`: Shell and navigation (`Navbar`, `Footer`, `DashboardShell`, `DashboardNav`).
- `components/ui/`: Base UI / shadcn primitives (`grid-pulse.tsx`).
- `context/`: Client authentication state and token hydration (`AuthContext.jsx`).
- `lib/`: Axios instance with Bearer/cookie interceptors (`api.js`), role/category/department constants (`constants.js`), and Tailwind `cn` helper (`utils.ts`).

### `.jsx` vs `.tsx` Convention
The frontend intentionally mixes `.jsx` and `.tsx`: TypeScript (`.tsx`/`.ts`) is used for the root app shell (`layout.tsx`), landing page (`page.tsx`, `components/landing/*`), and shadcn/UI primitives (`lib/utils.ts`, `components/ui/*`), while dashboard portals, forms, and AuthContext use `.jsx`/`.js` for rapid iteration with dynamic Express API payloads. Both compile cleanly together under `tsconfig.json` (`allowJs: true`) and `tsc --noEmit`.

---

## 9. Backend Request Lifecycle

Every API request in `backend/` flows through a layered pipeline (`backend/app.js` exports `app` separately from `backend/server.js` for testability):

1. **Global Security & Parsing (`backend/app.js`):** `helmet` (`crossOriginResourcePolicy: 'cross-origin'`) → `cors` (validates `Origin` against comma-separated `CLIENT_URL` with `credentials: true`) → `express.json({ limit: '1mb' })` & `express.urlencoded({ limit: '1mb' })` → `cookieParser()` → `sanitizeBody` (`backend/middleware/sanitize.js` strips `$` and `.` keys and trims strings).
2. **Routing & Rate Limiting (`backend/routes/*.js`):** Maps `/api/*` endpoints; `authRoutes.js` applies `express-rate-limit` (max 40 requests / 15 min) on `/login` and `/register`.
3. **Auth & RBAC Middleware (`backend/middleware/auth.js`):** `authenticate` / `optionalAuth` extracts JWT from `Authorization: Bearer` or `campusloop_token` cookie, verifies signature, checks `accountStatus === 'active'`, and `authorize(...roles)` enforces role permissions.
4. **Validation (`backend/validators/schemas.js`):** Zod schemas validate request bodies/queries before persistence.
5. **Controller & Model (`backend/controllers/*.js`, `backend/models/*.js`):** `asyncHandler` wraps controllers that execute Mongoose queries and atomic updates (`findOneAndUpdate`).
6. **Standardized Response & Error Handling (`backend/utils/apiResponse.js`, `backend/middleware/errorHandler.js`):** Successes return `{ success: true, message, data, meta }`; `AppError`, Mongoose `CastError`/`ValidationError`/duplicate-key errors, and unknown routes return `{ success: false, message, details }` with appropriate HTTP status codes.
