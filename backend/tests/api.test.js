const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../app');
const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');

require('./setup');

async function createUser({ fullName, email, password = 'Password1', role = 'student', accountStatus = 'active', department = 'Computer Science', USN = '1CL23CS001' }) {
  const passwordHash = await bcrypt.hash(password, 4);
  return User.create({
    fullName,
    email,
    passwordHash,
    role,
    accountStatus,
    department,
    USN,
    year: '3rd Year'
  });
}

function buildEventPayload(overrides = {}) {
  const now = Date.now();
  return {
    title: 'Distributed Systems Workshop',
    description: 'Hands-on workshop covering consensus algorithms and fault tolerance.',
    category: 'Workshops',
    date: new Date(now + 10 * 86400000).toISOString(),
    startTime: '10:00',
    endTime: '13:00',
    venue: 'CS Seminar Hall B-204',
    department: 'Computer Science',
    registrationStart: new Date(now - 86400000).toISOString(),
    registrationDeadline: new Date(now + 8 * 86400000).toISOString(),
    capacity: 2,
    contactInformation: 'org@campusloop.edu',
    status: 'registration_open',
    ...overrides
  };
}

async function loginAs(email, password = 'Password1') {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.data.token;
}

describe('CampusLoop API Integration Tests', () => {
  describe('Auth & Account Status', () => {
    it('registers a student, rejects duplicate email, and rejects invalid payload', async () => {
      const payload = {
        fullName: 'Aarav Student',
        email: 'aarav@campusloop.edu',
        USN: '1CL23CS010',
        password: 'Password1',
        confirmPassword: 'Password1',
        department: 'Computer Science',
        year: '3rd Year'
      };

      const res = await request(app).post('/api/auth/register').send(payload);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();

      const dup = await request(app).post('/api/auth/register').send(payload);
      expect(dup.status).toBe(409);
      expect(dup.body.success).toBe(false);

      const invalid = await request(app).post('/api/auth/register').send({ email: 'bad' });
      expect(invalid.status).toBe(400);
      expect(invalid.body.success).toBe(false);
    });

    it('logs in valid user, rejects wrong password, blocks unauthenticated & deactivated users', async () => {
      await createUser({ fullName: 'Active Student', email: 'active@campusloop.edu', role: 'student' });
      await createUser({ fullName: 'Blocked Student', email: 'blocked@campusloop.edu', role: 'student', accountStatus: 'deactivated' });

      const ok = await request(app).post('/api/auth/login').send({ email: 'active@campusloop.edu', password: 'Password1' });
      expect(ok.status).toBe(200);
      expect(ok.body.data.token).toBeTruthy();

      const badPass = await request(app).post('/api/auth/login').send({ email: 'active@campusloop.edu', password: 'WrongPassword1' });
      expect(badPass.status).toBe(401);

      const noTok = await request(app).get('/api/auth/me');
      expect(noTok.status).toBe(401);

      const deactivated = await request(app).post('/api/auth/login').send({ email: 'blocked@campusloop.edu', password: 'Password1' });
      expect([401, 403]).toContain(deactivated.status);
    });
  });

  describe('RBAC Enforcement', () => {
    it('prevents student from creating events, blocks organizer from admin routes, allows admin to provision organizer', async () => {
      await createUser({ fullName: 'Stu', email: 'stu@campusloop.edu', role: 'student' });
      await createUser({ fullName: 'Org', email: 'org@campusloop.edu', role: 'organizer' });
      await createUser({ fullName: 'Adm', email: 'adm@campusloop.edu', role: 'admin' });

      const stuToken = await loginAs('stu@campusloop.edu');
      const orgToken = await loginAs('org@campusloop.edu');
      const admToken = await loginAs('adm@campusloop.edu');

      const stuCreate = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${stuToken}`)
        .send(buildEventPayload());
      expect(stuCreate.status).toBe(403);

      const orgAdmin = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${orgToken}`);
      expect(orgAdmin.status).toBe(403);

      const admProv = await request(app)
        .post('/api/users/organizers')
        .set('Authorization', `Bearer ${admToken}`)
        .send({
          fullName: 'New Organizer',
          email: 'neworg@campusloop.edu',
          password: 'Password1',
          department: 'Electronics',
          role: 'organizer'
        });
      expect(admProv.status).toBe(201);
      expect(admProv.body.data.user.role).toBe('organizer');
    });
  });

  describe('Events CRUD & Validation', () => {
    it('creates, lists (filter/search/paginate), updates, deletes event and rejects invalid input', async () => {
      await createUser({ fullName: 'Org', email: 'org@campusloop.edu', role: 'organizer' });
      const orgToken = await loginAs('org@campusloop.edu');

      const invalid = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${orgToken}`)
        .send({ title: 'No' });
      expect(invalid.status).toBe(400);

      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${orgToken}`)
        .send(buildEventPayload());
      expect(created.status).toBe(201);
      const eventId = created.body.data.event._id;

      const list = await request(app).get('/api/events?search=Distributed&page=1&limit=5');
      expect(list.status).toBe(200);
      expect(list.body.data.events.length).toBe(1);

      const updated = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${orgToken}`)
        .send({ venue: 'Updated Auditorium' });
      expect(updated.status).toBe(200);
      expect(updated.body.data.event.venue).toBe('Updated Auditorium');

      const deleted = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${orgToken}`);
      expect(deleted.status).toBe(200);
    });
  });

  describe('Atomic Seat Reservations, Attendance & Notifications', () => {
    it('handles reservation, duplicate 409, full 409, concurrent reservations, cancellation, attendance, and notifications', async () => {
      const org = await createUser({ fullName: 'Org', email: 'org@campusloop.edu', role: 'organizer' });
      await createUser({ fullName: 'S1', email: 's1@campusloop.edu', role: 'student', USN: '1CL23CS001' });
      await createUser({ fullName: 'S2', email: 's2@campusloop.edu', role: 'student', USN: '1CL23CS002' });
      await createUser({ fullName: 'S3', email: 's3@campusloop.edu', role: 'student', USN: '1CL23CS003' });

      const orgToken = await loginAs('org@campusloop.edu');
      const s1Token = await loginAs('s1@campusloop.edu');
      const s2Token = await loginAs('s2@campusloop.edu');
      const s3Token = await loginAs('s3@campusloop.edu');

      const event = await Event.create({
        ...buildEventPayload({ capacity: 2 }),
        organizerId: org._id,
        moderationStatus: 'approved'
      });

      // First student registers -> 201 + notification created
      const r1 = await request(app)
        .post(`/api/registrations/${event._id}`)
        .set('Authorization', `Bearer ${s1Token}`);
      expect(r1.status).toBe(201);
      const reg1Id = r1.body.data.registration._id;

      // Duplicate registration -> 409
      const dup = await request(app)
        .post(`/api/registrations/${event._id}`)
        .set('Authorization', `Bearer ${s1Token}`);
      expect(dup.status).toBe(409);

      // Concurrent registrations for last remaining seat (capacity = 2, 1 left)
      const [c2, c3] = await Promise.all([
        request(app).post(`/api/registrations/${event._id}`).set('Authorization', `Bearer ${s2Token}`),
        request(app).post(`/api/registrations/${event._id}`).set('Authorization', `Bearer ${s3Token}`)
      ]);
      const statuses = [c2.status, c3.status].sort();
      expect(statuses).toEqual([201, 409]);

      const refreshed = await Event.findById(event._id);
      expect(refreshed.registeredCount).toBe(2);

      // Organizer marks attendance present; student cannot mark attendance
      const stuAtt = await request(app)
        .patch(`/api/attendance/${reg1Id}`)
        .set('Authorization', `Bearer ${s1Token}`)
        .send({ attendanceStatus: 'present' });
      expect(stuAtt.status).toBe(403);

      const orgAtt = await request(app)
        .patch(`/api/attendance/${reg1Id}`)
        .set('Authorization', `Bearer ${orgToken}`)
        .send({ attendanceStatus: 'present' });
      expect(orgAtt.status).toBe(200);
      expect(orgAtt.body.data.registration.attendanceStatus).toBe('present');

      // Notifications created on registration + mark read + mark all read
      const notifs = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${s1Token}`);
      expect(notifs.status).toBe(200);
      expect(notifs.body.data.notifications.length).toBeGreaterThanOrEqual(1);
      const nId = notifs.body.data.notifications[0]._id;

      const markOne = await request(app)
        .patch(`/api/notifications/${nId}/read`)
        .set('Authorization', `Bearer ${s1Token}`);
      expect(markOne.status).toBe(200);

      const markAll = await request(app)
        .patch('/api/notifications/read-all')
        .set('Authorization', `Bearer ${s1Token}`);
      expect(markAll.status).toBe(200);

      // Cancel registration frees a seat
      const cancel = await request(app)
        .delete(`/api/registrations/${reg1Id}`)
        .set('Authorization', `Bearer ${s1Token}`);
      expect(cancel.status).toBe(200);

      const afterCancel = await Event.findById(event._id);
      expect(afterCancel.registeredCount).toBe(1);
    });
  });

  describe('Error Handling', () => {
    it('returns standard error envelope for unknown routes and malformed ObjectIds', async () => {
      const notFound = await request(app).get('/api/does-not-exist');
      expect(notFound.status).toBe(404);
      expect(notFound.body.success).toBe(false);

      const badId = await request(app).get('/api/events/not-a-valid-object-id');
      expect(badId.status).toBe(400);
      expect(badId.body.success).toBe(false);
    });
  });
});
