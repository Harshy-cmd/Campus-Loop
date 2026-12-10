# CampusLoop — Database Architecture & CRUD Reference

## 1. Connection Handling (`backend/config/db.js`)
- Reads `process.env.MONGODB_URI` (falls back to `mongodb://127.0.0.1:27017/campusloop` in local dev).
- Calls `mongoose.connect(uri)` and logs `MongoDB connected: <host>/<name>`.
- On connection error, logs `MongoDB connection error: <message>` and exits with `process.exit(1)` so the server never starts in a broken state.
- `backend/scripts/seed.js` is idempotent: it clears existing documents (`deleteMany({})`) across `User`, `Event`, `Registration`, and `Notification` before inserting fresh demo data with placeholder demo credentials.

---

## 2. Collections, Fields, References & Indexes

### `User` (`backend/models/User.js`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `fullName` | `String` | Required |
| `email` | `String` | Required, unique, lowercase |
| `passwordHash` | `String` | Required, `select: false` (bcrypt hash) |
| `USN` | `String` | Uppercase student/staff ID |
| `department` | `String` | Department name |
| `year` | `Number` / `String` | Academic year |
| `role` | `String` | Enum: `'student' \| 'organizer' \| 'admin'` |
| `profileImage` | `String` | Optional URL/path |
| `accountStatus` | `String` | Enum: `'active' \| 'deactivated'` |

- **Indexes:** `{ role: 1, accountStatus: 1 }`, `{ department: 1 }`, unique `email`.

### `Event` (`backend/models/Event.js`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `title`, `description`, `objectives` | `String` | Core event details |
| `category` | `String` | One of 10 campus event categories |
| `bannerImage` | `String` | Optional `/uploads/...` or URL |
| `date`, `startTime`, `endTime`, `venue` | `Date` / `String` | Schedule & location |
| `department` | `String` | Hosting department |
| `organizerId` | `ObjectId` | Ref `User` |
| `registrationStart`, `registrationDeadline` | `Date` | Registration window |
| `capacity`, `registeredCount` | `Number` | `capacity` `1..10000`, `registeredCount` default `0` |
| `eligibility`, `eligibleDepartments` | `String` / `[String]` | Department restriction list |
| `schedule` | `[{ time, activity }]` | Embedded subdocuments |
| `status`, `moderationStatus` | `String` | Lifecycle & admin moderation state |
| `requiresApproval`, `isFeatured` | `Boolean` | Approval gate & homepage feature flag |

- **Indexes:** `{ status: 1, date: 1 }`, `{ category: 1, department: 1 }`, `{ organizerId: 1 }`, text index on `{ title: 'text', description: 'text', venue: 'text' }`.

### `Registration` (`backend/models/Registration.js`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `studentId` | `ObjectId` | Ref `User`, required |
| `eventId` | `ObjectId` | Ref `Event`, required |
| `registeredAt` | `Date` | Default `Date.now` |
| `registrationStatus` | `String` | `'pending' \| 'confirmed' \| 'rejected' \| 'cancelled'` |
| `attendanceStatus` | `String` | `'not_marked' \| 'present' \| 'absent'` |
| `attendanceMarkedAt` | `Date` | Default `null` |

- **Indexes:** Compound unique `{ studentId: 1, eventId: 1 }`, `{ eventId: 1, registrationStatus: 1 }`, `{ studentId: 1, registrationStatus: 1 }`.

### `Notification` (`backend/models/Notification.js`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `userId` | `ObjectId` | Ref `User`, required |
| `title`, `message`, `type` | `String` | Notification payload |
| `relatedEventId` | `ObjectId` | Ref `Event` |
| `isRead` | `Boolean` | Default `false` |

- **Indexes:** `{ userId: 1, isRead: 1, createdAt: -1 }`.

---

## 3. Atomic Seat Reservation & Rollback (`registrationController.js`)
1. Checks for an existing non-cancelled registration (`409` if duplicate).
2. Executes `Event.findOneAndUpdate({ _id: eventId, status: { $in: ['published', 'registration_open'] }, $expr: { $lt: ['$registeredCount', '$capacity'] } }, { $inc: { registeredCount: 1 } }, { new: true })`.
3. If `null`, throws `409` (`This event has reached maximum capacity.`).
4. Creates `Registration` (or re-activates a `'cancelled'` one). If saving fails, immediately rolls back `Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } })`.

---

## 4. CRUD Mapping Table

| Collection | Operation | Endpoint | Mongoose Call |
|---|---|---|---|
| **User** | Create | `POST /api/auth/register`, `POST /api/users/organizers` | `User.create(...)` |
| **User** | Read | `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/users` | `User.findOne({ email }).select('+passwordHash')`, `User.findById(...)`, `User.find(...)` |
| **User** | Update | `PUT /api/users/profile`, `PATCH /api/users/:id/status` | `User.findByIdAndUpdate(...)` |
| **Event** | Create | `POST /api/events` | `Event.create(...)` |
| **Event** | Read | `GET /api/events`, `GET /api/events/:id` | `Event.find(filter).sort(...).skip(...).limit(...)`, `Event.findById(...).populate(...)` |
| **Event** | Update | `PUT /api/events/:id`, `PATCH /api/events/:id/status` | `Event.findByIdAndUpdate(...)` / `event.save()` |
| **Event** | Delete | `DELETE /api/events/:id` | `Event.findByIdAndDelete(...)` or status `'cancelled'` |
| **Registration** | Create | `POST /api/registrations/:eventId` | `Event.findOneAndUpdate(...)` + `Registration.create(...)` |
| **Registration** | Read | `GET /api/registrations/my`, `GET /api/registrations/event/:eventId` | `Registration.find(...).populate(...)` |
| **Registration** | Update | `PATCH /api/registrations/:id/status`, `PATCH /api/attendance/:registrationId` | `registration.save()` / `Registration.findByIdAndUpdate(...)` |
| **Registration** | Delete/Cancel | `DELETE /api/registrations/:id` | Sets `registrationStatus = 'cancelled'` + `Event.findByIdAndUpdate(..., { $inc: { registeredCount: -1 } })` |
| **Notification** | Create | `POST /api/registrations/:eventId`, `POST /api/notifications/announce/:eventId` | `Notification.create(...)` / `Notification.insertMany(...)` |
| **Notification** | Read | `GET /api/notifications` | `Notification.find({ userId }).sort({ createdAt: -1 })` + `countDocuments(...)` |
| **Notification** | Update | `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all` | `Notification.findOneAndUpdate(...)` / `Notification.updateMany(...)` |
