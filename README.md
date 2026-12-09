# CampusLoop

**Unified Campus Event Discovery, Registration & Attendance Infrastructure**

CampusLoop is a full-stack, role-based campus operations platform built with **Next.js 16 (App Router)** and **Express + MongoDB**. It replaces scattered chat threads and manual spreadsheets with a single verifiable system of record for **Students**, **Organizers**, and **University Administrators**.

---

## Table of Contents

1. [System Architecture & Request Lifecycle](#system-architecture--request-lifecycle)
2. [Design System: Cobalt Precision](#design-system-cobalt-precision)
3. [Core Features & Internal Mechanics](#core-features--internal-mechanics)
4. [Role-Based Portals & Frontend Routes (21 Pages)](#role-based-portals--frontend-routes-21-pages)
5. [REST API Reference & Response Contract](#rest-api-reference--response-contract)
6. [MongoDB Data Models & Indexes](#mongodb-data-models--indexes)
7. [Repository Structure](#repository-structure)
8. [Local Setup, Scripts & Demo Accounts](#local-setup-scripts--demo-accounts)

---

## System Architecture & Request Lifecycle

CampusLoop is cleanly split into two decoupled tiers: `frontend/` (Next.js 16 + Turbopack + Tailwind CSS v4 + GSAP + Lenis + Recharts) and `backend/` (Express 4 + Mongoose 8 + MongoDB).

```mermaid
flowchart LR
  subgraph Client["Frontend (Next.js 16 · :3000)"]
    UI["App Router Pages & Cobalt UI"]
    AuthCtx["AuthContext + ProtectedRoute"]
    Axios["Axios Client (lib/api.js)"]
    UI --> AuthCtx --> Axios
  end

  subgraph API["Backend (Express 4 · :5000)"]
    Sec["helmet · cors · cookieParser · sanitizeBody"]
    AuthMW["authenticate / optionalAuth / authorize"]
    Ctrl["Controllers + Zod / Model Validation"]
    Err["errorHandler + apiResponse"]
    Sec --> AuthMW --> Ctrl --> Err
  end

  subgraph DB["MongoDB (127.0.0.1:27017/campusloop)"]
    Users[("User")]
    Events[("Event")]
    Regs[("Registration")]
    Notifs[("Notification")]
  end

  Axios -- "HTTP JSON + Bearer / Cookie" --> Sec
  Ctrl <-- "Mongoose Queries & Atomic Updates" --> DB
```

### How the Frontend & Backend Connect and Respond
1. **Session & Token Transport**:
   - On `POST /api/auth/login` or `POST /api/auth/register`, the backend issues a signed JWT (`JWT_EXPIRES_IN=7d`) and returns it in the JSON payload while also setting an HTTP-only cookie (`campusloop_token`).
   - `frontend/context/AuthContext.jsx` stores the token in `localStorage` (`campusloop_token`) and hydrates the user on mount via `GET /api/auth/me`.
   - Every outgoing Axios request in `frontend/lib/api.js` (`withCredentials: true`) automatically attaches `Authorization: Bearer <token>` via a request interceptor.
2. **Backend Middleware Pipeline (`backend/app.js`)**:
   - `helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })` hardens HTTP headers while allowing cross-origin banner/image loads from `/uploads`.
   - `cors` validates `Origin` against the comma-separated `CLIENT_URL` allowlist (`http://localhost:3000` by default) with `credentials: true`.
   - `express.json({ limit: '1mb' })` + `express.urlencoded({ extended: true, limit: '1mb' })` parse payloads safely.
   - `cookieParser()` extracts cookies for `extractToken`.
   - `sanitizeBody` (`backend/middleware/sanitize.js`) recursively strips keys starting with `$` or containing `.` (NoSQL injection protection) and trims all string values.
3. **Standardized Response Envelope (`backend/utils/apiResponse.js`)**:
   - **Success**: `{ "success": true, "message": "...", "data": { ... }, "meta": { ... } }` (`data` and `meta` omitted when `null`).
   - **Error**: Handled centrally by `errorHandler` and `AppError`, returning `{ "success": false, "message": "...", "details": [...] }` with appropriate HTTP status codes (`400`, `401`, `403`, `404`, `409`, `429`).

---

## Design System: Cobalt Precision

The frontend implements the **CampusLoop — Cobalt Precision** design system (`frontend/app/globals.css`, `frontend/app/layout.tsx`):

- **Dual-Mode Palette**:
  - **Light Mode**: `#F7F8FC` paper canvas, `#FFFFFF` elevated surfaces, `#111827` primary ink, `#0048AA` / `#0B5FD8` Cobalt primary, `#06B6D4` Cyan accent.
  - **Dark Mode**: `#0B0F1A` deep navy canvas (never pure black), `#111726` / `#161E30` layered surfaces, `#F1F5F9` ink, `#86A9FF` / `#0B5FD8` Cobalt, `#22D3EE` Cyan accent.
- **Three-Font Typographic Hierarchy**:
  - **Display & Headings**: `Space Grotesk` (`--font-display`) with `-0.02em` tight tracking.
  - **Body & UI**: `IBM Plex Sans` (`--font-body`).
  - **Metrics, USNs, Dates & Badges**: `JetBrains Mono` (`--font-outlier`) with mandatory `tabular-nums`.
- **Signature Architectural Motifs**:
  - **Chamfered Corners**: `.chamfer-card` (`14px` top-right 45° notch) and `.chamfer-sm` (`8px` notch) via `clip-path`.
  - **Dot-Grid Canvas & Hero Glow**: `24px` `.bg-dot-grid` background texture paired with `.hero-glow` radial cobalt illumination.
  - **Dashboard Shell (`DashboardShell.jsx`)**: Collapsible `240px` / `72px` left sidebar, mobile slide-over drawer, and sticky `64px` top bar with live `⌘K` Command Palette (`CommandPalette.jsx`), unread notification badge, theme switcher (`next-themes`), and role pill.

---

## Core Features & Internal Mechanics

### 1. Authentication & Role-Based Access Control (RBAC)
- **Roles**: `student`, `organizer`, and `admin`.
- **Public Self-Registration**: Students register via `/register` (`POST /api/auth/register`). Privileged accounts (`organizer`, `admin`) can only be provisioned by an administrator via `POST /api/users/organizers` to prevent unauthorized event publishing.
- **Rate Limiting**: `POST /api/auth/login` and `POST /api/auth/register` are protected by `express-rate-limit` (max 40 requests per 15-minute window).
- **Route Guards**: `ProtectedRoute.jsx` checks `AuthContext` loading/role state on the client and redirects unauthenticated or unauthorized users; `authenticate` and `authorize(...roles)` enforce token validity, `accountStatus === 'active'`, and role permissions on the server.

### 2. Atomic Seat Reservation & Registration Lifecycle
Implemented in `backend/controllers/registrationController.js`:
1. Validates event existence, `moderationStatus === 'approved'`, open status (`published` or `registration_open`), registration window (`registrationStart` ≤ `now` ≤ `registrationDeadline`), and `eligibleDepartments` (returns `403` if restricted).
2. Prevents duplicate active registrations via both a query check and a compound unique index `{ studentId: 1, eventId: 1 }` on `Registration`.
3. **Atomic Capacity Enforcement**: Executes `Event.findOneAndUpdate` with `$expr: { $lt: ['$registeredCount', '$capacity'] }` and `$inc: { registeredCount: 1 }`. Under concurrent load, MongoDB guarantees seats cannot be overbooked.
4. **Approval & Rollback**: Sets `registrationStatus` to `'pending'` if `event.requiresApproval` is `true`, otherwise `'confirmed'`. If saving the `Registration` document fails, `registeredCount` is immediately rolled back (`$inc: { registeredCount: -1 }`).
5. **Re-registration & Notifications**: Cancelled registrations can be re-claimed cleanly, and every registration automatically creates an in-app `Notification` record for the student.

### 3. Event Management, Search & Moderation
- **Categories**: `Technical Events`, `Hackathons`, `Workshops`, `Cultural Events`, `Sports`, `Seminars`, `Competitions`, `Academic Events`, `Entrepreneurship Events`, `Other Campus Activities`.
- **Lifecycle Statuses**: `draft` → `published` / `registration_open` → `registration_closed` → `ongoing` → `completed` / `cancelled`.
- **Full-Text & Faceted Filtering**: Indexed on `{ title: 'text', description: 'text', venue: 'text' }`, `{ status: 1, date: 1 }`, `{ category: 1, department: 1 }`, and `{ organizerId: 1 }`.
- **Admin Governance**: Administrators can approve/reject events (`moderationStatus`), star flagship listings (`isFeatured`), and toggle user `accountStatus` (`active` / `deactivated`).

### 4. Attendance Check-In, CSV Export & Broadcast Announcements
- **Check-In**: Organizers mark confirmed participants as `present` or `absent` (`PATCH /api/attendance/:registrationId`), which updates `attendanceMarkedAt` and recalculates turnout gauges in real time.
- **Responsive Mobile Check-In**: On mobile viewports (`< md`), `/dashboard/organizer/events/[id]/participants` switches from the desktop data table to compact check-in cards with one-tap `Present` / `Absent` pills.
- **CSV Export**: Generates and downloads an RFC-escaped CSV roster (`Name`, `USN`, `Email`, `Department`, `Year`, `Registration Status`, `Attendance`) directly in the browser.
- **Broadcast Announcements**: `POST /api/notifications/announce/:eventId` delivers targeted in-app notifications to registered participants.

### 5. Live Telemetry & Analytics
- **Landing Page Telemetry**: Aggregates live seat utilization across campus events into the `RadialGauge` component alongside `GET /api/analytics/public`.
- **Organizer Console**: Displays 6 KPI cards, `Overall Attendance Rate` `RadialGauge`, and a Cobalt-to-Cyan gradient `Recharts` bar chart (`Registrations by Event`).
- **Admin Console & Analytics**: Displays 8 platform KPIs, `Active Publication Ratio` gauge, `Monthly Event Creation` line chart, `Category Distribution` bar chart, and `User Growth` bar chart.

---

## Role-Based Portals & Frontend Routes (21 Pages)

| Scope | Route | File | Purpose |
|---|---|---|---|
| **Public** | `/` | `frontend/app/page.tsx` | 12-section GSAP & Lenis landing page (Hero, Telemetry, Categories, RoleCards, PortalPreview, FAQ) |
| **Public** | `/landing-preview` | `frontend/app/(landing-preview)/landing-preview/page.tsx` | Dedicated landing page preview route |
| **Public** | `/events` | `frontend/app/events/page.jsx` | Full searchable/filterable event directory with pagination |
| **Public** | `/events/[id]` | `frontend/app/events/[id]/page.jsx` | Event details, schedule, eligibility, seat meter & one-click registration |
| **Public** | `/about` | `frontend/app/about/page.jsx` | Platform overview & organizer provisioning guide |
| **Public** | `/login` | `frontend/app/login/page.jsx` | Portal sign-in with quick-fill development demo buttons |
| **Public** | `/register` | `frontend/app/register/page.jsx` | Student account registration |
| **Student** | `/dashboard/student` | `frontend/app/dashboard/student/page.jsx` | KPI sparklines, upcoming registered events, notifications, open events |
| **Student** | `/dashboard/student/registrations` | `frontend/app/dashboard/student/registrations/page.jsx` | Manage active registrations & cancel seats |
| **Student** | `/dashboard/student/history` | `frontend/app/dashboard/student/history/page.jsx` | Completed events & verified attendance record |
| **Student** | `/dashboard/student/notifications` | `frontend/app/dashboard/student/notifications/page.jsx` | In-app notification center (mark read / mark all read) |
| **Student** | `/dashboard/student/profile` | `frontend/app/dashboard/student/profile/page.jsx` | View & update student profile details |
| **Organizer** | `/dashboard/organizer` | `frontend/app/dashboard/organizer/page.jsx` | 6 KPIs, Attendance Rate gauge, Registrations chart, Your Events table |
| **Organizer** | `/dashboard/organizer/events/new` | `frontend/app/dashboard/organizer/events/new/page.jsx` | Create a new campus event (with banner upload & schedule items) |
| **Organizer** | `/dashboard/organizer/events/[id]/edit` | `frontend/app/dashboard/organizer/events/[id]/edit/page.jsx` | Edit existing event details & capacity |
| **Organizer** | `/dashboard/organizer/events/[id]/participants` | `frontend/app/dashboard/organizer/events/[id]/participants/page.jsx` | Approvals, live Present/Absent check-in, CSV export & announcements |
| **Organizer** | `/dashboard/organizer/profile` | `frontend/app/dashboard/organizer/profile/page.jsx` | View & update organizer profile |
| **Admin** | `/dashboard/admin` | `frontend/app/dashboard/admin/page.jsx` | 8 platform KPIs, quick governance links & Category Distribution chart |
| **Admin** | `/dashboard/admin/users` | `frontend/app/dashboard/admin/users/page.jsx` | List users, provision organizers/admins & toggle active status |
| **Admin** | `/dashboard/admin/events` | `frontend/app/dashboard/admin/events/page.jsx` | Moderate events, toggle Featured status & remove listings |
| **Admin** | `/dashboard/admin/analytics` | `frontend/app/dashboard/admin/analytics/page.jsx` | Publication ratio, monthly event creation, category & user growth charts |

---

## REST API Reference & Response Contract

Base URL: `http://localhost:5000/api`

| Group | Method & Endpoint | Access | Description |
|---|---|---|---|
| **Health** | `GET /health` | Public | API health & timestamp check |
| **Auth** | `POST /auth/register` | Public (Rate-limited) | Register a student account |
| **Auth** | `POST /auth/login` | Public (Rate-limited) | Authenticate & issue JWT + cookie |
| **Auth** | `POST /auth/logout` | Public | Clear session cookie |
| **Auth** | `GET /auth/me` | Authenticated | Return current safe user object |
| **Users** | `GET /users/profile` | Authenticated | Fetch own profile |
| **Users** | `PUT /users/profile` | Authenticated | Update own profile |
| **Users** | `GET /users` | `admin` | List & filter all users |
| **Users** | `POST /users/organizers` | `admin` | Provision organizer or admin account |
| **Users** | `GET /users/:id` | `admin` | Fetch user by ID |
| **Users** | `PATCH /users/:id/status` | `admin` | Activate or deactivate user account |
| **Events** | `GET /events` | Public (`optionalAuth`) | Filter, search, sort & paginate events |
| **Events** | `GET /events/:id` | Public (`optionalAuth`) | Get full event details |
| **Events** | `POST /events` | `organizer`, `admin` | Create new event |
| **Events** | `PUT /events/:id` | `organizer`, `admin` | Update event |
| **Events** | `DELETE /events/:id` | `organizer`, `admin` | Delete or cancel event |
| **Events** | `PATCH /events/:id/status` | `organizer`, `admin` | Update status, moderation, or featured flag |
| **Registrations** | `GET /registrations/my` | `student`, `organizer`, `admin` | Current user's registrations |
| **Registrations** | `GET /registrations/event/:eventId` | `organizer`, `admin` | Event participant roster |
| **Registrations** | `POST /registrations/:eventId` | `student` | Atomically reserve a seat |
| **Registrations** | `PATCH /registrations/:id/status` | `organizer`, `admin` | Approve (`confirmed`) or `rejected` |
| **Registrations** | `DELETE /registrations/:id` | `student`, `admin` | Cancel registration & free seat |
| **Attendance** | `GET /attendance/:eventId` | `organizer`, `admin` | Event attendance roster |
| **Attendance** | `GET /attendance/:eventId/report` | `organizer`, `admin` | Attendance summary report |
| **Attendance** | `PATCH /attendance/:registrationId` | `organizer`, `admin` | Mark `present` or `absent` |
| **Notifications** | `GET /notifications` | Authenticated | List notifications + `unreadCount` |
| **Notifications** | `PATCH /notifications/read-all` | Authenticated | Mark all notifications as read |
| **Notifications** | `PATCH /notifications/:id/read` | Authenticated | Mark single notification as read |
| **Notifications** | `POST /notifications/announce/:eventId` | `organizer`, `admin` | Broadcast announcement to registrants |
| **Analytics** | `GET /analytics/public` | Public | Public event/student/registration totals |
| **Analytics** | `GET /analytics/student` | `student`, `organizer`, `admin` | Student participation metrics |
| **Analytics** | `GET /analytics/organizer` | `organizer`, `admin` | Organizer stats, attendance & event breakdown |
| **Analytics** | `GET /analytics/admin` | `admin` | Platform-wide KPIs, monthly & category trends |
| **Upload** | `POST /upload` | `student`, `organizer`, `admin` | Upload JPEG/PNG/WebP image (max 5 MB) to `/uploads` |

---

## MongoDB Data Models & Indexes

- **`User` (`backend/models/User.js`)**: `fullName`, `email` (unique, lowercase), `passwordHash` (`select: false`), `USN` (uppercase), `department`, `year`, `role` (`student` | `organizer` | `admin`), `profileImage`, `accountStatus` (`active` | `deactivated`). Indexed on `{ role, accountStatus }` and `{ department }`.
- **`Event` (`backend/models/Event.js`)**: `title`, `description`, `objectives`, `category`, `bannerImage`, `date`, `startTime`, `endTime`, `venue`, `department`, `organizerId` (ref `User`), `registrationStart`, `registrationDeadline`, `capacity` (`1..10000`), `registeredCount`, `eligibility`, `eligibleDepartments`, `schedule` (`[{ time, activity }]`), `contactInformation`, `status`, `requiresApproval`, `isFeatured`, `moderationStatus`. Indexed on `{ status, date }`, `{ category, department }`, `{ organizerId }`, and text index on `title`, `description`, `venue`.
- **`Registration` (`backend/models/Registration.js`)**: `studentId` (ref `User`), `eventId` (ref `Event`), `registeredAt`, `registrationStatus` (`pending` | `confirmed` | `rejected` | `cancelled`), `attendanceStatus` (`not_marked` | `present` | `absent`), `attendanceMarkedAt`. Compound unique index `{ studentId, eventId }` plus `{ eventId, registrationStatus }` and `{ studentId, registrationStatus }`.
- **`Notification` (`backend/models/Notification.js`)**: `userId` (ref `User`), `title`, `message`, `type`, `relatedEventId` (ref `Event`), `isRead`. Indexed on `{ userId, isRead, createdAt: -1 }`.

---

## Repository Structure

```text
Campus-Loop/
├── backend/                     # Express 4 + Mongoose 8 REST API (:5000)
│   ├── config/db.js             # MongoDB connection setup
│   ├── controllers/             # Auth, User, Event, Registration, Attendance, Notification, Analytics
│   ├── middleware/              # JWT auth/RBAC, body sanitizer, global errorHandler
│   ├── models/                  # Mongoose schemas & indexes
│   ├── routes/                  # Express route modules (/api/*)
│   ├── scripts/                 # seed.js & verify-api.js
│   ├── uploads/                 # Static image uploads served at /uploads
│   ├── utils/apiResponse.js     # AppError, sendSuccess, asyncHandler
│   ├── validators/schemas.js    # Zod request validation schemas
│   ├── app.js                   # Express app & middleware pipeline
│   ├── server.js                # HTTP server entrypoint
│   └── package.json
│
├── frontend/                    # Next.js 16 App Router + Tailwind v4 (:3000)
│   ├── app/                     # 21 pages across public, student, organizer, and admin routes
│   │   ├── globals.css          # Cobalt Precision tokens, .chamfer-card, .bg-dot-grid
│   │   └── layout.tsx           # Space Grotesk + IBM Plex Sans + JetBrains Mono + Providers
│   ├── components/
│   │   ├── common/              # AsciiField, CometDialPanel, CommandPalette (⌘K), ProtectedRoute, RadialGauge, StatusBadge
│   │   ├── events/              # EventCard
│   │   ├── forms/               # EventForm
│   │   ├── landing/             # 12-section landing UI (Hero, Telemetry, LightRays, SideRays, SmoothScroll, etc.)
│   │   ├── layout/              # Navbar, Footer, DashboardShell, DashboardNav
│   │   ├── ui/                  # Base UI / shadcn primitives (grid-pulse)
│   │   └── CometDial.jsx        # Interactive CometDial widget
│   ├── context/AuthContext.jsx  # Client session state & token persistence
│   ├── lib/                     # Axios client (api.js), constants.js, utils.ts
│   ├── .env.example             # Sample environment variables template
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Local Setup, Scripts & Demo Accounts

### Prerequisites
- **Node.js** 20+ and **npm**
- **MongoDB** running locally on `mongodb://127.0.0.1:27017`

### Environment Variables

**`backend/.env`**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/campusloop
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

**`frontend/.env.local`**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 1. Start the Backend API (`http://localhost:5000`)
```powershell
cd backend
npm install
npm run seed      # Clears & seeds demo users, events, registrations & notifications
npm run dev       # Starts nodemon server.js (or `npm start` for node server.js)
```

Other backend scripts:
- `npm run test:api` — Runs `scripts/verify-api.js` API verification suite.

### 2. Start the Frontend Web App (`http://localhost:3000`)
```powershell
cd frontend
npm install
npm run dev       # Starts Next.js 16 dev server (Turbopack)
```

Other frontend scripts:
- `npm run typecheck` — Runs `tsc --noEmit`
- `npm run lint` — Runs `eslint`
- `npm run format` — Formats TypeScript/TSX files with Prettier
- `npm run build` — Creates optimized production build (`next build`)
- `npm run start` — Starts production Next.js server

### Development Demo Accounts (from `backend/scripts/seed.js`)
| Role | Email | Password |
|---|---|---|
| **Student** | `student@campusloop.edu` | `Student@1234` |
| **Organizer** | `organizer@campusloop.edu` | `Organizer@1234` |
| **Admin** | `admin@campusloop.edu` | `Admin@1234` |
