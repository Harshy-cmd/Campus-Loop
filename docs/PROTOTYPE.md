# CampusLoop — Prototype & Viva Demo Guide

## 1. Frontend Route Inventory (21 Pages)

| # | Route | Role Access | Purpose | Asset Reference |
|---|---|---|---|---|
| 1 | `/` | Public | 12-section GSAP + Lenis landing page (Hero, Telemetry, Categories, RoleCards, PortalPreview, FAQ) | `docs/assets/landing-light.png`, `docs/assets/landing-dark.png` |
| 2 | `/landing-preview` | Public | Dedicated landing preview route | — |
| 3 | `/events` | Public | Searchable, filterable, paginated event directory | — |
| 4 | `/events/[id]` | Public | Event details, schedule, eligibility, seat meter & registration | — |
| 5 | `/about` | Public | Platform overview & organizer provisioning guide | — |
| 6 | `/login` | Public | Portal sign-in with development demo quick-fill buttons | — |
| 7 | `/register` | Public | Student self-registration form | — |
| 8 | `/dashboard/student` | `student` | KPI sparklines, upcoming registered events, notifications, open events | `docs/assets/student-dashboard.png` |
| 9 | `/dashboard/student/registrations` | `student` | Manage active registrations & cancel seats | — |
| 10 | `/dashboard/student/history` | `student` | Completed events & verified attendance record | — |
| 11 | `/dashboard/student/notifications` | `student` | In-app notification center (mark read / mark all read) | — |
| 12 | `/dashboard/student/profile` | `student` | View & update student profile | — |
| 13 | `/dashboard/organizer` | `organizer` | 6 KPIs, Attendance Rate gauge, Registrations chart, Your Events table | `docs/assets/organizer-dashboard.png` |
| 14 | `/dashboard/organizer/events/new` | `organizer` | Create event with banner upload & schedule items | — |
| 15 | `/dashboard/organizer/events/[id]/edit` | `organizer` | Edit existing event details & capacity | — |
| 16 | `/dashboard/organizer/events/[id]/participants` | `organizer` | Approvals, live Present/Absent check-in (mobile cards `< md`), CSV export, announcements | `docs/assets/mobile-checkin.png` |
| 17 | `/dashboard/organizer/profile` | `organizer` | View & update organizer profile | — |
| 18 | `/dashboard/admin` | `admin` | 8 platform KPIs, quick governance links & Category Distribution chart | — |
| 19 | `/dashboard/admin/users` | `admin` | List users, provision organizers/admins & toggle active status | — |
| 20 | `/dashboard/admin/events` | `admin` | Moderate events, toggle Featured status & remove listings | — |
| 21 | `/dashboard/admin/analytics` | `admin` | Publication ratio, monthly event creation, category & user growth charts | `docs/assets/admin-analytics.png` |

> End-to-end walkthrough GIF: `docs/assets/demo.gif`.

---

## 2. Viva Live Demo Script (8–10 Steps)

**Pre-check (5 min before viva):** Open `https://campusloop-api-ftw3.onrender.com/api/health` to wake the Render free-tier API, then open `https://campus-loop-x.netlify.app`.

1. **Landing & Theme Toggle (`/`):** Show the Cobalt Precision landing page, scroll through Live Telemetry and Role Cards, and toggle Light/Dark mode in the navbar.
2. **Public Event Discovery (`/events`):** Filter events by category/department and open an event detail page (`/events/[id]`) to show the live seat meter (`registeredCount / capacity`).
3. **Student Sign-In (`/login` → `/dashboard/student`):** Sign in with `student@campusloop.edu` / `Student@1234`. Show KPI sparklines, upcoming registrations, and recent notifications.
4. **Atomic Seat Reservation (`/events/[id]`):** Register for an open event, verify the seat count increments by 1, and show the new confirmation in `/dashboard/student/registrations` and `/dashboard/student/notifications`.
5. **Command Palette (`⌘K`):** Press `Ctrl+K` / `⌘K` inside the dashboard shell to demonstrate instant keyboard navigation.
6. **Organizer Console (`/login` → `/dashboard/organizer`):** Sign in with `organizer@campusloop.edu` / `Organizer@1234`. Show the 6 KPIs, `Overall Attendance Rate` gauge, and `Registrations by Event` chart.
7. **Live Check-In & Mobile View (`/dashboard/organizer/events/[id]/participants`):** Mark a participant `Present` / `Absent`, resize below `768px` (DevTools mobile view) to show the responsive check-in cards, and click **Export CSV** to demonstrate roster export.
8. **Broadcast Announcement:** Send a quick announcement from the Participants page and note how registrants receive it in-app.
9. **Admin Governance & Analytics (`/login` → `/dashboard/admin/analytics`):** Sign in with `admin@campusloop.edu` / `Admin@1234`. Show platform-wide analytics, then visit `/dashboard/admin/events` (moderation/featured toggle) and `/dashboard/admin/users` (organizer provisioning).
