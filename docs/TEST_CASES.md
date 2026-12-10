# CampusLoop — Test Cases & Verification Report

## How to Run

### Backend Integration Suite (`Jest` + `Supertest` + `mongodb-memory-server`)
```bash
cd backend
npm test
```
Latest observed output: `Test Suites: 1 passed, 1 total | Tests: 6 passed, 6 total` (`4.093 s` / `5.376 s` after `npm ci`).

### Frontend Component & Integration Suite (`Vitest` + `React Testing Library`)
```bash
cd frontend
npm test
```
Latest observed output: `Test Files: 2 passed (2) | Tests: 9 passed (9)` (`5.46s`).

### Live API Smoke Script (Requires Running Backend + Seeded DB)
```bash
cd backend
npm run test:api
```
Latest observed output: `ALL 13 API INTEGRATION CHECKS PASSED!`

---

## 1. Automated Backend Integration Tests (`backend/tests/api.test.js`)

| ID | Module | Scenario | Input | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| **TC-BE-01** | Auth | Student registration, duplicate email, invalid payload | Valid student payload; repeat email; `{ email: 'bad' }` | `201` with JWT; `409` on duplicate; `400` on invalid | Passed | PASS |
| **TC-BE-02** | Auth | Login success, wrong password, no token, deactivated account | Active user; wrong password; unauth `/api/auth/me`; deactivated user | `200` token; `401` bad password; `401` no token; `401`/`403` blocked | Passed | PASS |
| **TC-BE-03** | RBAC | Student event create, organizer admin route, admin organizer provision | Student `POST /events`; Organizer `GET /users`; Admin `POST /users/organizers` | `403` student; `403` organizer; `201` admin | Passed | PASS |
| **TC-BE-04** | Events | Create, search/filter/paginate, update, delete, invalid input | Invalid `{ title: 'No' }`; valid event CRUD payloads | `400` invalid; `201` create; `200` list/update/delete | Passed | PASS |
| **TC-BE-05** | Registrations, Attendance & Notifications | Reserve seat, duplicate `409`, concurrent last-seat lock (`Promise.all`), mark attendance (`org` vs `stu`), read/mark-all notifications, cancel frees seat | `capacity: 2`, 3 students (`s1`, concurrent `s2`+`s3`), attendance patch, notification endpoints, cancel `DELETE` | `201` + `409` dup + `[201, 409]` concurrent (`registeredCount === 2`); `403` student / `200` org attendance; `200` notifs; `registeredCount === 1` after cancel | Passed | PASS |
| **TC-BE-06** | Error Handling | Unknown route and malformed MongoDB ObjectId | `GET /api/does-not-exist`, `GET /api/events/not-a-valid-object-id` | `404` & `400` with `{ success: false, message }` | Passed | PASS |

---

## 2. Automated Frontend Tests (`frontend/tests/components.test.jsx` & `frontend/tests/integration.test.jsx`)

| ID | Module | Scenario | Input | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| **TC-FE-01** | `StatusBadge` | Render confirmed and pending status labels | `<StatusBadge status="confirmed" />`, `<StatusBadge status="pending" />` | Renders `Confirmed` and `Pending` text | Passed | PASS |
| **TC-FE-02** | `EventCard` | Render event metadata & Featured badge | Event object (`HackLoop 2026`, `isFeatured: true`) | Displays title, category, venue, `Featured` badge | Passed | PASS |
| **TC-FE-03** | `ProtectedRoute` | Redirect unauthenticated user | `user: null, loading: false` | Calls `router.replace('/login')`, hides children | Passed | PASS |
| **TC-FE-04** | `ProtectedRoute` | Redirect unauthorized role | `user: { role: 'student' }`, `roles: ['admin']` | Calls `router.replace('/dashboard/student')`, hides children | Passed | PASS |
| **TC-FE-05** | `LoginPage` | Display error toast on failed login | Rejected `login()` promise | Calls `toast.error('Invalid email or password')` | Passed | PASS |
| **TC-FE-06** | `AuthContext` | Resolve to Guest without API call when token is absent | Empty `localStorage` | Renders `Guest` without calling `/auth/me` | Passed | PASS |
| **TC-FE-07** | `AuthContext` | Hydrate user from `/auth/me` when token is present | `campusloop_token` set in `localStorage` | Calls `GET /auth/me` and renders user email | Passed | PASS |
| **TC-FE-08** | `EventsPage` | Transition from loading to rendered event cards | Mocked `/events` 200 response | Renders `Robotics Expo 2026` card | Passed | PASS |
| **TC-FE-09** | `EventsPage` | Transition from loading to visible error alert on failure | Mocked `/events` rejected promise | Renders `role="alert"` with error message & Retry button | Passed | PASS |

---

## 3. End-to-End Manual Scenarios (Per Role)

| ID | Role | Scenario | Steps | Expected Outcome |
|---|---|---|---|---|
| **E2E-01** | **Student** | Discover, reserve seat & verify notification | Sign in at `/login` → open `/events` → click an open event → click **Register Now** → check `/dashboard/student/registrations` & `/dashboard/student/notifications`. | Seat count increments by 1, registration appears as `Confirmed`/`Pending`, and an in-app notification is created. |
| **E2E-02** | **Organizer** | Check-in participant & export CSV | Sign in as organizer → open `/dashboard/organizer` → click **Participants** on an event → toggle **Present** / **Absent** (and verify `< 768px` mobile card layout) → click **Export CSV**. | Turnout `RadialGauge` updates immediately and browser downloads an RFC-escaped `.csv` file. |
| **E2E-03** | **Admin** | Moderate event & provision organizer | Sign in as admin → open `/dashboard/admin/events` to toggle Featured/Moderation → open `/dashboard/admin/users` to create an organizer account. | Event featured/moderation status updates in DB and new organizer can sign in. |
