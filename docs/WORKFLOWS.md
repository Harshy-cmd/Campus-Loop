# CampusLoop — User Workflows

## 1. Authentication & Role Routing
1. **Student Registration (`/register`):** Student submits `fullName`, `email`, `password`, `USN`, `department`, and `year`. Backend validates via Zod, hashes password with `bcryptjs`, sets `role: 'student'`, and returns JWT + `campusloop_token` HTTP-only cookie.
2. **Portal Sign-In (`/login`):** User enters credentials (or clicks a development quick-fill button). `AuthContext` stores the token in `localStorage`, hydrates `user` via `GET /api/auth/me`, and redirects by role (`/dashboard/student`, `/dashboard/organizer`, `/dashboard/admin`).
3. **Route Guarding:** `ProtectedRoute.jsx` verifies authentication and `allowedRoles`, redirecting unauthenticated users to `/login` and unauthorized roles to their own dashboard.

---

## 2. Student Workflows

### Browse & Reserve a Seat
1. Visit `/events` (or `/` featured section) and filter by search query, category, or department (`GET /api/events`).
2. Open `/events/[id]` to inspect schedule, venue, eligibility, and live seat meter (`registeredCount / capacity`).
3. Click **Register Now** (`POST /api/registrations/:eventId`).
   - Backend checks event approval, open status, registration window, and `eligibleDepartments`.
   - Atomically increments `registeredCount` only if `registeredCount < capacity`.
   - Creates `Registration` (`pending` if `requiresApproval`, else `confirmed`) and a `Notification`.
4. Manage active seats at `/dashboard/student/registrations` (cancel via `DELETE /api/registrations/:id` to decrement `registeredCount`).
5. View completed events & attendance at `/dashboard/student/history`, and mark notifications read at `/dashboard/student/notifications`.

---

## 3. Organizer Workflows

### Create Event, Approve Registrants & Check-In
1. Open `/dashboard/organizer/events/new`, upload an optional banner (`POST /api/upload`), fill event details/schedule, and submit (`POST /api/events`).
2. Manage registrations and attendance at `/dashboard/organizer/events/[id]/participants`:
   - **Approvals:** Approve (`confirmed`) or `rejected` pending registrants (`PATCH /api/registrations/:id/status`).
   - **Check-In:** Mark confirmed participants `present` or `absent` (`PATCH /api/attendance/:registrationId`). Below `768px` (`< md`), the UI switches from a table to mobile check-in cards.
   - **CSV Export:** Click **Export CSV** to generate and download an RFC-escaped CSV roster in the browser.
   - **Broadcast Announcement:** Submit title + message (`POST /api/notifications/announce/:eventId`) to notify registered participants.

---

## 4. Admin Workflows

### Provisioning, Moderation & Analytics
1. **User Governance (`/dashboard/admin/users`):** Create `organizer` or `admin` accounts (`POST /api/users/organizers`) and toggle any user's `accountStatus` (`active` / `deactivated`) via `PATCH /api/users/:id/status`.
2. **Event Moderation (`/dashboard/admin/events`):** Approve/reject submitted events, toggle `isFeatured` (`PATCH /api/events/:id/status`), or delete listings (`DELETE /api/events/:id`).
3. **Platform Analytics (`/dashboard/admin/analytics`):** Inspect `Active Publication Ratio`, `Monthly Event Creation`, `Category Distribution`, and `User Growth` (`GET /api/analytics/admin`).

---

## 5. Key Workflow Diagrams

### Atomic Seat Reservation & Cancellation
```mermaid
flowchart TD
  S["Student clicks Register"] --> V{"Approved, open, in window & eligible?"}
  V -- No --> E1["400 / 403 Error Toast"]
  V -- Yes --> U["Event.findOneAndUpdate ($lt registeredCount capacity -> +1)"]
  U -- Null --> E2["409 Event Full"]
  U -- OK --> R["Insert Registration (pending or confirmed)"]
  R -- Error --> RB["Rollback registeredCount (-1)"]
  R -- OK --> N["Create Notification + 201"]
```

### Organizer Check-In & Broadcast Flow
```mermaid
sequenceDiagram
  actor Org as "Organizer"
  participant UI as "Participants Page"
  participant API as "Express API"
  participant DB as "MongoDB"

  Org->>UI: Tap Present / Absent on participant
  UI->>API: PATCH /api/attendance/:registrationId
  API->>DB: Update attendanceStatus & attendanceMarkedAt
  DB-->>API: Updated Registration
  API-->>UI: 200 OK -> Update turnout RadialGauge
  Org->>UI: Submit Broadcast Announcement
  UI->>API: POST /api/notifications/announce/:eventId
  API->>DB: Insert Notification for each registrant
  API-->>UI: 201 Created -> Toast confirmation
```
