<a id="top"></a>

<div align="center">

<!-- TODO: Replace the emoji banner below with your custom logo, e.g. <img src="frontend/public/logo.svg" alt="CampusLoop Logo" width="88" /> -->
<h1>🎓 CampusLoop</h1>

<p><strong>Unified Campus Event Discovery, Registration &amp; Attendance Infrastructure</strong></p>

<p>
  <a href="https://campus-loop-x.netlify.app">Live Demo</a> •
  <a href="https://campusloop-api-ftw3.onrender.com/api/health">API Health</a> •
  <a href="#table-of-contents">Docs</a> •
  <a href="https://github.com/Harshy-cmd/Campus-Loop/issues/new">Report Bug</a>
</p>

<p>
  <a href="https://app.netlify.com/sites/campus-loop-x/deploys"><img src="https://img.shields.io/netlify/campus-loop-x?label=Netlify&logo=netlify" alt="Netlify Status" /></a>
  <a href="https://campusloop-api-ftw3.onrender.com/api/health"><img src="https://img.shields.io/badge/Render-API%20Live-46E3B7?logo=render&logoColor=white" alt="Render API" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Node.js-20+-339933?logo=nodedotjs&logoColor=white" alt="Node.js 20+" />
  <img src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" alt="Express 4" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <!-- TODO: Update the license badge once you add a LICENSE file -->
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License" />
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome" />
  <a href="https://github.com/Harshy-cmd/Campus-Loop/commits/main"><img src="https://img.shields.io/github/last-commit/Harshy-cmd/Campus-Loop" alt="Last Commit" /></a>
  <a href="https://github.com/Harshy-cmd/Campus-Loop/stargazers"><img src="https://img.shields.io/github/stars/Harshy-cmd/Campus-Loop?style=social" alt="GitHub Stars" /></a>
</p>

</div>

---

CampusLoop is a full-stack, role-based campus operations platform built with **Next.js 16 (App Router)**, **Express 4**, and **MongoDB**. It replaces scattered chat threads and manual spreadsheets with a single verifiable system of record for **Students**, **Organizers**, and **University Administrators**.

---

## 🌐 Live Demo

| Service | Platform | Live URL |
|---|---|---|
| **Web Application** | Netlify | [https://campus-loop-x.netlify.app](https://campus-loop-x.netlify.app) |
| **REST API & Health Check** | Render | [https://campusloop-api-ftw3.onrender.com/api/health](https://campusloop-api-ftw3.onrender.com/api/health) |

> [!NOTE]
> **Cold-Start Behavior on Render Free Tier:** The backend API sleeps after ~15 minutes of inactivity. The first request after idle may take **30–60 seconds** while the instance wakes up.

### Demo Accounts (For Demo Use Only)

| Role | Email | Password | Capabilities |
|---|---|---|---|
| **Student** | `student@campusloop.edu` | `Student@1234` | Browse events, reserve seats, view history & notifications |
| **Organizer** | `organizer@campusloop.edu` | `Organizer@1234` | Create/edit events, approve registrants, mark attendance, export CSV |
| **Admin** | `admin@campusloop.edu` | `Admin@1234` | Provision organizers/admins, moderate & feature events, view analytics |

> [!WARNING]
> Demo credentials above are seeded by `backend/scripts/seed.js` for evaluation and local development only. Never use default passwords in a real production environment.

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 📸 Screenshots & Preview

<div align="center">
  <img src="docs/assets/demo.gif" alt="CampusLoop Walkthrough Demo" width="800" />
</div>

<details open>
<summary><strong>🖼️ Interface Gallery (Light, Dark, Role Portals &amp; Mobile Check-In)</strong></summary>

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Landing Page (Light Mode)</strong><br />
      <img src="docs/assets/landing-light.png" alt="Landing Page Light Mode" />
    </td>
    <td align="center" width="50%">
      <strong>Landing Page (Dark Mode)</strong><br />
      <img src="docs/assets/landing-dark.png" alt="Landing Page Dark Mode" />
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Student Dashboard</strong><br />
      <img src="docs/assets/student-dashboard.png" alt="Student Dashboard" />
    </td>
    <td align="center" width="50%">
      <strong>Organizer Dashboard &amp; Check-In</strong><br />
      <img src="docs/assets/organizer-dashboard.png" alt="Organizer Dashboard and Check-In" />
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Admin Governance &amp; Analytics</strong><br />
      <img src="docs/assets/admin-analytics.png" alt="Admin Governance and Analytics" />
    </td>
    <td align="center" width="50%">
      <strong>Mobile Participant Check-In (&lt; md)</strong><br />
      <img src="docs/assets/mobile-checkin.png" alt="Mobile Participant Check-In" />
    </td>
  </tr>
</table>

</details>

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 📑 Table of Contents

1. [Why CampusLoop?](#-why-campusloop)
2. [Feature Highlights by Role](#-feature-highlights-by-role)
3. [Design System: Cobalt Precision](#-design-system-cobalt-precision)
4. [Architecture & Data Flows](#-architecture--data-flows)
5. [Tech Stack](#-tech-stack)
6. [API, Routes, Models & Environment Reference](#-api-routes-models--environment-reference)
7. [Quick Start (Local Development)](#-quick-start-local-development)
8. [Deployment Guide (Netlify + Render + Atlas)](#-deployment-guide-netlify--render--atlas)
9. [Troubleshooting](#-troubleshooting)
10. [Repository Structure](#-repository-structure)
11. [Security Architecture](#-security-architecture)
12. [Roadmap, Contributing & License](#-roadmap-contributing--license)

---

## 💡 Why CampusLoop?

| Campus Pain Point | How CampusLoop Solves It |
|---|---|
| **Scattered announcements** across chat groups and posters | Centralized, full-text searchable directory across **10 event categories** and department filters |
| **Overbooked events** from Google Forms & manual sheets | **Atomic MongoDB seat reservation** (`$expr: { $lt: ['$registeredCount', '$capacity'] }`) guarantees zero overbooking under concurrent load |
| **Unverified attendance** & messy check-in spreadsheets | One-tap **Present / Absent** check-in (responsive mobile cards on `< md`), real-time turnout gauges, and **RFC-escaped CSV export** |
| **Unauthorized event publishing** | Strict **RBAC**: students self-register, while `organizer` and `admin` accounts are provisioned exclusively by administrators |

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## ✨ Feature Highlights by Role

| Role | Core Capabilities |
|---|---|
| **🎓 Student** | • Discover events with full-text search, category/department filters, and pagination (`/events`)<br>• Check eligibility, schedule items, and live seat meters before one-click registration (`/events/[id]`)<br>• Manage active registrations, cancel seats, and track verified attendance history (`/dashboard/student/*`)<br>• Receive automated in-app notifications on registration and organizer broadcasts |
| **📣 Organizer** | • Create and edit rich events with banner image uploads (`/upload`), schedules, capacity (`1..10000`), and approval toggles<br>• Monitor 6 KPIs, `Overall Attendance Rate` `RadialGauge`, and Cobalt-to-Cyan `Recharts` registration charts<br>• Approve/reject pending registrants, mark live `Present` / `Absent` attendance, and broadcast announcements<br>• Export participant rosters (`Name`, `USN`, `Email`, `Department`, `Year`, `Registration Status`, `Attendance`) as CSV |
| **🛡️ University Admin** | • Provision `organizer` and `admin` accounts (`POST /api/users/organizers`) and toggle user `accountStatus` (`active` / `deactivated`)<br>• Moderate event submissions (`moderationStatus`), star flagship listings (`isFeatured`), and remove listings<br>• Track 8 platform KPIs, `Active Publication Ratio` gauge, monthly event creation, category distribution, and user growth charts |

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 🎨 Design System: Cobalt Precision

CampusLoop implements the **Cobalt Precision** design system (`frontend/app/globals.css`, `frontend/app/layout.tsx`) with `next-themes` dual-mode support:

- **Light Mode:** `#F7F8FC` paper canvas, `#FFFFFF` elevated surfaces, `#111827` primary ink, `#0048AA` / `#0B5FD8` Cobalt primary, `#06B6D4` Cyan accent.
- **Dark Mode:** `#0B0F1A` deep navy canvas, `#111726` / `#161E30` layered surfaces, `#F1F5F9` ink, `#86A9FF` / `#0B5FD8` Cobalt, `#22D3EE` Cyan accent.
- **Typography:** `Space Grotesk` (`--font-display`, `-0.02em` tight tracking) for headings, `IBM Plex Sans` (`--font-body`) for UI copy, and `JetBrains Mono` (`--font-outlier`, `tabular-nums`) for metrics, USNs, dates, and badges.
- **Architectural Motifs:** `.chamfer-card` (`14px` 45° notch) and `.chamfer-sm` (`8px` notch) via `clip-path`, `24px` `.bg-dot-grid` background, `.hero-glow` radial illumination, `Lenis` + `GSAP` 12-section landing experience, and `DashboardShell.jsx` with a `⌘K` Command Palette.

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 🏗️ Architecture & Data Flows

### 1. System Architecture

```mermaid
flowchart LR
  subgraph Client["Frontend (Next.js 16 · Netlify)"]
    UI["App Router Pages & Cobalt UI"]
    AuthCtx["AuthContext + ProtectedRoute"]
    Axios["Axios Client (lib/api.js)"]
    UI --> AuthCtx --> Axios
  end

  subgraph API["Backend (Express 4 · Render)"]
    Sec["helmet · cors · cookieParser · sanitizeBody"]
    AuthMW["authenticate / optionalAuth / authorize"]
    Ctrl["Controllers + Zod / Model Validation"]
    Err["errorHandler + apiResponse"]
    Sec --> AuthMW --> Ctrl --> Err
  end

  subgraph DB["MongoDB Atlas (M0 · campusloop)"]
    Users[("User")]
    Events[("Event")]
    Regs[("Registration")]
    Notifs[("Notification")]
  end

  Axios -- "HTTPS JSON + Bearer / Cookie" --> Sec
  Ctrl <-- "Mongoose Queries & Atomic Updates" --> DB
```

### 2. Request & Auth Lifecycle

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant FE as "Next.js Frontend"
  participant API as "Express API"
  participant MW as "Middleware Pipeline"
  participant DB as "MongoDB Atlas"

  User->>FE: Submit login credentials
  FE->>API: POST /api/auth/login (withCredentials: true)
  API->>MW: helmet -> cors -> json(1mb) -> sanitizeBody -> rateLimit
  MW->>DB: Find user + verify bcrypt passwordHash
  DB-->>MW: Active user document
  MW-->>FE: 200 JSON { success, data } + Set-Cookie(campusloop_token)
  FE->>FE: Persist token in localStorage & hydrate AuthContext
  FE->>API: Subsequent request with Authorization Bearer + Cookie
  API-->>FE: Standardized { success, message, data, meta } envelope
```

### 3. Atomic Seat Reservation Flow

```mermaid
flowchart TD
  A["POST /api/registrations/:eventId (student)"] --> B{"Event exists & moderationStatus == approved?"}
  B -- No --> R1["Return 404 / 403"]
  B -- Yes --> C{"Status open, within registration window & department eligible?"}
  C -- No --> R2["Return 400 / 403"]
  C -- Yes --> D{"Existing active registration?"}
  D -- Yes --> R3["Return 409 Conflict (unique studentId + eventId)"]
  D -- No --> E["Event.findOneAndUpdate: $lt registeredCount capacity -> $inc +1"]
  E -- Null (Full) --> R4["Return 409 Event Full"]
  E -- Success --> F["Create Registration (pending if requiresApproval else confirmed)"]
  F -- Save Fails --> G["Rollback Event registeredCount ($inc -1)"]
  F -- Success --> H["Create in-app Notification & return 201"]
```

### 4. Production Deployment Topology

```mermaid
flowchart LR
  Browser["User Browser"] -- "HTTPS" --> Netlify["Netlify (Next.js 16 + @netlify/plugin-nextjs)"]
  Browser -- "HTTPS API + Cookies" --> Render["Render Web Service (Express 4 · /api/health)"]
  Netlify -. "Build-time NEXT_PUBLIC_API_URL" .-> Render
  Render -- "MONGODB_URI (SRV)" --> Atlas["MongoDB Atlas (Free M0 Cluster)"]
```

### 5. MongoDB Entity-Relationship Diagram

```mermaid
erDiagram
  USER ||--o{ EVENT : "organizes (organizerId)"
  USER ||--o{ REGISTRATION : "submits (studentId)"
  EVENT ||--o{ REGISTRATION : "receives (eventId)"
  USER ||--o{ NOTIFICATION : "receives (userId)"
  EVENT ||--o{ NOTIFICATION : "triggers (relatedEventId)"

  USER {
    ObjectId _id PK
    string fullName
    string email UK
    string USN
    string department
    string role
    string accountStatus
  }
  EVENT {
    ObjectId _id PK
    string title
    string category
    date date
    string venue
    number capacity
    number registeredCount
    string status
    string moderationStatus
    boolean isFeatured
  }
  REGISTRATION {
    ObjectId _id PK
    ObjectId studentId FK
    ObjectId eventId FK
    string registrationStatus
    string attendanceStatus
    date attendanceMarkedAt
  }
  NOTIFICATION {
    ObjectId _id PK
    ObjectId userId FK
    ObjectId relatedEventId FK
    string title
    string type
    boolean isRead
  }
```

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | ![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) ![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=flat-square&logo=greensock&logoColor=black) `Lenis` `Recharts` `next-themes` `Axios` |
| **Backend** | ![Node.js](https://img.shields.io/badge/Node.js_20+-339933?style=flat-square&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express_4-000000?style=flat-square&logo=express&logoColor=white) `Mongoose 8` `Zod` `JWT` `bcryptjs` `helmet` `cors` `express-rate-limit` `multer` |
| **Database** | ![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white) Local MongoDB (`127.0.0.1:27017`) in dev, Atlas M0 in production |
| **Hosting** | ![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white) ![Render](https://img.shields.io/badge/Render-46E3B7?style=flat-square&logo=render&logoColor=white) |

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 📚 API, Routes, Models & Environment Reference

<details>
<summary><strong>🔌 Full REST API Reference (Base URL: <code>/api</code>)</strong></summary>

Standardized response envelope (`backend/utils/apiResponse.js`):
- **Success:** `{ "success": true, "message": "...", "data": { ... }, "meta": { ... } }` (`data` and `meta` omitted when `null`)
- **Error:** `{ "success": false, "message": "...", "details": [...] }` with HTTP `400`, `401`, `403`, `404`, `409`, `429`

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

</details>

<details>
<summary><strong>🗺️ All 21 Frontend Routes (Next.js App Router)</strong></summary>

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

</details>

<details>
<summary><strong>🗄️ MongoDB Data Models &amp; Indexes</strong></summary>

- **`User` (`backend/models/User.js`):** `fullName`, `email` (unique, lowercase), `passwordHash` (`select: false`), `USN` (uppercase), `department`, `year`, `role` (`student` | `organizer` | `admin`), `profileImage`, `accountStatus` (`active` | `deactivated`). Indexed on `{ role, accountStatus }` and `{ department }`.
- **`Event` (`backend/models/Event.js`):** `title`, `description`, `objectives`, `category`, `bannerImage`, `date`, `startTime`, `endTime`, `venue`, `department`, `organizerId` (ref `User`), `registrationStart`, `registrationDeadline`, `capacity` (`1..10000`), `registeredCount`, `eligibility`, `eligibleDepartments`, `schedule` (`[{ time, activity }]`), `contactInformation`, `status`, `requiresApproval`, `isFeatured`, `moderationStatus`. Indexed on `{ status, date }`, `{ category, department }`, `{ organizerId }`, and text index on `title`, `description`, `venue`.
- **`Registration` (`backend/models/Registration.js`):** `studentId` (ref `User`), `eventId` (ref `Event`), `registeredAt`, `registrationStatus` (`pending` | `confirmed` | `rejected` | `cancelled`), `attendanceStatus` (`not_marked` | `present` | `absent`), `attendanceMarkedAt`. Compound unique index `{ studentId, eventId }` plus `{ eventId, registrationStatus }` and `{ studentId, registrationStatus }`.
- **`Notification` (`backend/models/Notification.js`):** `userId` (ref `User`), `title`, `message`, `type`, `relatedEventId` (ref `Event`), `isRead`. Indexed on `{ userId, isRead, createdAt: -1 }`.

</details>

<details>
<summary><strong>🔐 Environment Variables (Placeholders)</strong></summary>

**`backend/.env`** (or Render Environment Variables):
```env
PORT=5000 # Automatically injected by Render in production
NODE_ENV=development # Use "production" on Render
MONGODB_URI=mongodb+srv://<username>:<url_encoded_password>@<cluster>.mongodb.net/campusloop?retryWrites=true&w=majority
JWT_SECRET=<replace_with_a_long_random_secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000 # Comma-separated CORS allowlist, no trailing slash (e.g. https://campus-loop-x.netlify.app)
```

**`frontend/.env.local`** (or Netlify Environment Variables):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api # Must end in /api (baked in at build time)
NODE_VERSION=20 # Set in Netlify build environment
```

</details>

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- **Node.js 20+** and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** cluster

### 1. Clone & Configure Environment

**Windows PowerShell:**
```powershell
git clone https://github.com/Harshy-cmd/Campus-Loop.git
cd Campus-Loop

# Create backend/.env and frontend/.env.local using the templates in the Environment Variables section above
```

**macOS / Linux:**
```bash
git clone https://github.com/Harshy-cmd/Campus-Loop.git
cd Campus-Loop

cp frontend/.env.example frontend/.env.local
# Create backend/.env with MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN=7d, CLIENT_URL=http://localhost:3000
```

### 2. Start the Backend API (`http://localhost:5000`)

**Windows PowerShell / macOS / Linux:**
```bash
cd backend
npm install
npm run seed      # Clears & seeds demo users, events, registrations & notifications
npm run dev       # Starts nodemon server.js (use `npm start` for production)
```

Other backend scripts:
- `npm run test:api` — Runs `scripts/verify-api.js` API verification suite.

### 3. Start the Frontend Web App (`http://localhost:3000`)

**Windows PowerShell / macOS / Linux:**
```bash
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

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 🚀 Deployment Guide (Netlify + Render + Atlas)

Production runs across three managed tiers: **Netlify** (frontend), **Render** (Express API), and **MongoDB Atlas** (free M0 cluster).

### 1. Database — MongoDB Atlas (M0)
1. Create a free **M0** cluster on MongoDB Atlas and a database user with read/write access.
2. Allow network access (`0.0.0.0/0` for Render's dynamic IPs).
3. Copy the SRV connection string and include the database name `campusloop`:
   ```text
   mongodb+srv://<username>:<url_encoded_password>@<cluster>.mongodb.net/campusloop?retryWrites=true&w=majority
   ```
4. Seed the Atlas database once from your local `/backend` directory:
   ```bash
   MONGODB_URI="mongodb+srv://<username>:<url_encoded_password>@<cluster>.mongodb.net/campusloop?retryWrites=true&w=majority" npm run seed
   ```

### 2. Backend — Render Web Service
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://campus-loop-x.netlify.app` (`PORT` is injected automatically by Render).

> [!WARNING]
> **Ephemeral Uploads on Render:** Render's free-tier filesystem is ephemeral—files uploaded to `backend/uploads/` via `POST /api/upload` are lost when the service restarts or redeploys. For persistent media storage, integrate **Cloudinary** or **Amazon S3**.

### 3. Frontend — Netlify
The repository includes a root [`netlify.toml`](netlify.toml) configured for the monorepo:
```toml
[build]
  base = "frontend"
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```
- Set **Environment Variables** in Netlify:
  - `NEXT_PUBLIC_API_URL=https://campusloop-api-ftw3.onrender.com/api`
  - `NODE_VERSION=20`

> [!IMPORTANT]
> `NEXT_PUBLIC_API_URL` **must end in `/api`** and is **baked into the client bundle at build time**. After adding or changing it in Netlify, trigger **Clear cache and deploy site** so Next.js rebuilds with the new value.

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 🔧 Troubleshooting

| Symptom | Likely Cause | Fix |
|---|---|---|
| **MongoDB `bad auth : authentication failed`** | Wrong Atlas username/password, leftover `<>` angle brackets, or unescaped special characters (`@`, `:`, `/`, `#`) in the password | Remove `<>` around credentials, verify the Atlas Database User password, and URL-encode special characters in `MONGODB_URI` |
| **CORS error in browser console** | `CLIENT_URL` on Render does not match the Netlify origin or has a trailing slash | Set `CLIENT_URL=https://campus-loop-x.netlify.app` (no trailing `/`, comma-separated if multiple origins) |
| **Netlify 404 on routes / refresh** | Missing `netlify.toml` or incorrect `publish` directory | Ensure root `netlify.toml` is present with `base = "frontend"`, `publish = ".next"`, and `@netlify/plugin-nextjs` enabled |
| **Deployed app calls `localhost:5000`** | `NEXT_PUBLIC_API_URL` was missing or wrong when Netlify ran `npm run build` | Set `NEXT_PUBLIC_API_URL=https://campusloop-api-ftw3.onrender.com/api` in Netlify and trigger a fresh deploy with cache cleared |

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 📁 Repository Structure

```text
Campus-Loop/
├── backend/                     # Express 4 + Mongoose 8 REST API (:5000)
│   ├── config/                  # MongoDB connection setup (db.js)
│   ├── controllers/             # Auth, User, Event, Registration, Attendance, Notification, Analytics
│   ├── middleware/              # JWT auth/RBAC, body sanitizer, global errorHandler
│   ├── models/                  # Mongoose schemas & indexes (User, Event, Registration, Notification)
│   ├── routes/                  # Express route modules (/api/*)
│   ├── scripts/                 # Database seeder (seed.js) & API verification (verify-api.js)
│   ├── tests/                   # Jest + Supertest + mongodb-memory-server integration tests
│   ├── uploads/                 # Static image uploads served at /uploads
│   ├── utils/                   # AppError, sendSuccess, asyncHandler (apiResponse.js)
│   ├── validators/              # Zod request validation schemas (schemas.js)
│   ├── .env.example             # Backend environment variables template
│   ├── app.js                   # Express app & security/middleware pipeline
│   ├── server.js                # HTTP server entrypoint
│   └── package.json
├── docs/                        # Planning, architecture, testing, deployment & visual assets
│   ├── assets/                  # Screenshots & walkthrough demo.gif
│   ├── DATABASE.md              # MongoDB schemas, indexes & CRUD mapping
│   ├── DEPLOYMENT_CHECKLIST.md  # Pre-viva checklist & troubleshooting
│   ├── PROJECT_PLAN.md          # Requirements, scope, frontend/backend architecture
│   ├── PROTOTYPE.md             # 21-route inventory & viva demo script
│   ├── TEST_CASES.md            # Automated & manual test cases with observed results
│   └── WORKFLOWS.md             # Role-based user workflows & Mermaid flows
├── frontend/                    # Next.js 16 App Router + Tailwind CSS v4 (:3000)
│   ├── app/                     # 21 pages across public, student, organizer, and admin routes
│   ├── components/
│   │   ├── common/              # AsciiField, CometDialPanel, CommandPalette (⌘K), ProtectedRoute, RadialGauge, StatusBadge
│   │   ├── events/              # EventCard
│   │   ├── forms/               # EventForm
│   │   ├── landing/             # 12-section GSAP + Lenis landing components
│   │   ├── layout/              # Navbar, Footer, DashboardShell, DashboardNav
│   │   ├── ui/                  # Base UI / shadcn primitives
│   │   ├── CometDial.jsx        # Interactive CometDial widget & CSS
│   │   └── theme-provider.tsx   # next-themes provider
│   ├── context/                 # Client session state & token persistence (AuthContext.jsx)
│   ├── lib/                     # Axios client (api.js), constants, utilities
│   ├── tests/                   # Vitest + React Testing Library component tests
│   ├── vitest.config.mjs        # Vitest configuration
│   ├── .env.example             # Sample environment variables template
│   └── package.json
├── netlify.toml                 # Netlify monorepo build & @netlify/plugin-nextjs config
├── .gitignore                   # Excludes node_modules, .next, build output, uploads & .env* files
├── LICENSE                      # MIT License
└── README.md
```

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 🎓 Rubric Coverage

| Evaluation Area (Marks) | Evidence & Artifacts |
|---|---|
| **1. Prototype & Project Planning (15)** | [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md), [`docs/WORKFLOWS.md`](docs/WORKFLOWS.md), [`docs/PROTOTYPE.md`](docs/PROTOTYPE.md), `docs/assets/*` |
| **2. Frontend Design, React.js (20)** | `frontend/app/*` (21 App Router pages), `frontend/components/*` (Cobalt Precision UI, `ProtectedRoute`, `CommandPalette`), `frontend/context/AuthContext.jsx` |
| **3. Backend Implementation, Node.js (20)** | `backend/app.js`, `backend/server.js`, `backend/routes/*`, `backend/controllers/*`, `backend/middleware/*`, `backend/validators/schemas.js`, `backend/.env.example` |
| **4. Database Integration, MongoDB (15)** | [`docs/DATABASE.md`](docs/DATABASE.md), `backend/config/db.js`, `backend/models/{User,Event,Registration,Notification}.js`, `backend/scripts/seed.js` |
| **5. Testing & Functionality (15)** | [`docs/TEST_CASES.md`](docs/TEST_CASES.md), `backend/tests/api.test.js` (`npm test`), `backend/scripts/verify-api.js` (`npm run test:api`), `frontend/tests/components.test.jsx` (`npm test`) |
| **6. Deployment (15)** | [`docs/DEPLOYMENT_CHECKLIST.md`](docs/DEPLOYMENT_CHECKLIST.md), [`netlify.toml`](netlify.toml), live Netlify frontend + Render API + MongoDB Atlas |

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 🔒 Security Architecture

- **JWT + HTTP-Only Cookies:** `POST /api/auth/login` and `/api/auth/register` sign a JWT (`JWT_EXPIRES_IN=7d`), return it for `Authorization: Bearer` headers, and set an HTTP-only `campusloop_token` cookie.
- **Role-Based Access Control (RBAC):** `authenticate` and `authorize(...roles)` verify token validity, enforce `accountStatus === 'active'`, and restrict privileged routes (`organizer`, `admin`). `ProtectedRoute.jsx` guards client dashboard routes.
- **Rate Limiting:** `express-rate-limit` caps `POST /api/auth/login` and `POST /api/auth/register` at **40 requests per 15-minute window**.
- **NoSQL Injection Sanitization:** `sanitizeBody` (`backend/middleware/sanitize.js`) recursively strips keys starting with `$` or containing `.` and trims all string inputs.
- **Hardened HTTP Headers & CORS:** `helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })` secures headers, `express.json({ limit: '1mb' })` bounds payload sizes, and `cors` strictly checks `CLIENT_URL` with `credentials: true`.

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

## 🗺️ Roadmap, Contributing & License

### Roadmap
- [x] Atomic seat reservation with MongoDB `$expr` capacity guard & rollback
- [x] Role-based portals (Student, Organizer, Admin) with `Cobalt Precision` UI
- [x] Live check-in, CSV roster export, and broadcast notifications
- [x] Production deployment on Netlify + Render + MongoDB Atlas
- [ ] Persistent media storage integration (Cloudinary / S3) for event banners
- [ ] QR-code ticket generation & scanner check-in

### Contributing
1. Fork the repository and create a feature branch: `git checkout -b feat/your-feature`
2. Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`)
3. Run checks before opening a PR (`npm run typecheck`, `npm run lint` in `frontend/`, and `npm run test:api` in `backend/`)
4. Open a Pull Request against `main`

### License
<!-- TODO: Add a LICENSE file (e.g. MIT) to the repository root and confirm the license name below. -->
Distributed under the **MIT License**. See `LICENSE` for more information.

### Acknowledgements
Built with [Next.js](https://nextjs.org/), [Express](https://expressjs.com/), [MongoDB](https://www.mongodb.com/), [Tailwind CSS](https://tailwindcss.com/), [GSAP](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/), and [Recharts](https://recharts.org/).

<div align="right"><a href="#top">⬆️ Back to top</a></div>

---

<div align="center">
  <p>Built with precision by <a href="https://github.com/Harshy-cmd"><strong>Harshy-cmd</strong></a></p>
  <p>⭐ If you find CampusLoop useful, please consider <a href="https://github.com/Harshy-cmd/Campus-Loop"><strong>starring this repository</strong></a>!</p>
</div>
