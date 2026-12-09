require('dotenv').config();
const http = require('http');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const app = require('../app');

let server;
let baseUrl;

async function req(method, path, { token, body } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function run() {
  await connectDB();
  server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
  console.log(`Testing API on ${baseUrl}`);

  // 1. Health check
  const health = await req('GET', '/health');
  assert(health.status === 200 && health.json.success, 'Health check failed');

  // 2. Login as student, organizer, admin
  const stuLogin = await req('POST', '/auth/login', {
    body: { email: 'student@campusloop.edu', password: 'Student@1234' }
  });
  assert(stuLogin.status === 200 && stuLogin.json.data.token, 'Student login failed');
  const stuToken = stuLogin.json.data.token;

  const orgLogin = await req('POST', '/auth/login', {
    body: { email: 'organizer@campusloop.edu', password: 'Organizer@1234' }
  });
  assert(orgLogin.status === 200 && orgLogin.json.data.token, 'Organizer login failed');
  const orgToken = orgLogin.json.data.token;

  const admLogin = await req('POST', '/auth/login', {
    body: { email: 'admin@campusloop.edu', password: 'Admin@1234' }
  });
  assert(admLogin.status === 200 && admLogin.json.data.token, 'Admin login failed');
  const admToken = admLogin.json.data.token;

  // 3. Invalid credentials rejected
  const badLogin = await req('POST', '/auth/login', {
    body: { email: 'student@campusloop.edu', password: 'WrongPassword1' }
  });
  assert(badLogin.status === 401, 'Invalid credentials should return 401');

  // 4. RBAC: Student cannot create event or access admin analytics
  const stuCreate = await req('POST', '/events', {
    token: stuToken,
    body: { title: 'Illegal Event' }
  });
  assert(stuCreate.status === 403, 'Student must be forbidden from creating events');

  const stuAdmin = await req('GET', '/analytics/admin', { token: stuToken });
  assert(stuAdmin.status === 403, 'Student must be forbidden from admin analytics');

  // 5. Organizer creates a test event with capacity 1
  const now = Date.now();
  const created = await req('POST', '/events', {
    token: orgToken,
    body: {
      title: 'API Verification Micro-Workshop',
      description: 'Automated verification event to test registration capacity and attendance.',
      category: 'Workshops',
      date: new Date(now + 5 * 86400000).toISOString(),
      startTime: '10:00',
      endTime: '12:00',
      venue: 'Lab 101',
      department: 'Computer Science',
      registrationStart: new Date(now - 86400000).toISOString(),
      registrationDeadline: new Date(now + 4 * 86400000).toISOString(),
      capacity: 1,
      contactInformation: 'org@campusloop.edu',
      status: 'registration_open'
    }
  });
  assert(created.status === 201, `Event creation failed: ${JSON.stringify(created.json)}`);
  const testEventId = created.json.data.event._id;

  // 6. Student registers -> succeeds
  const reg1 = await req('POST', `/registrations/${testEventId}`, { token: stuToken });
  assert(reg1.status === 201, `Student registration failed: ${JSON.stringify(reg1.json)}`);
  const regId = reg1.json.data.registration._id;

  // 7. Duplicate registration -> 409
  const dupReg = await req('POST', `/registrations/${testEventId}`, { token: stuToken });
  assert(dupReg.status === 409, 'Duplicate registration should return 409');

  // 8. Second student tries to register when full -> 409
  const stu2Login = await req('POST', '/auth/login', {
    body: { email: 'ananya.d@campusloop.edu', password: 'Student@1234' }
  });
  const stu2Token = stu2Login.json.data.token;
  const fullReg = await req('POST', `/registrations/${testEventId}`, { token: stu2Token });
  assert(fullReg.status === 409, `Full event should return 409, got ${fullReg.status}`);

  // 9. Organizer marks attendance -> present
  const att = await req('PATCH', `/attendance/${regId}`, {
    token: orgToken,
    body: { attendanceStatus: 'present' }
  });
  assert(att.status === 200 && att.json.data.registration.attendanceStatus === 'present', 'Attendance mark failed');

  // 10. Student cannot mark attendance -> 403
  const stuAtt = await req('PATCH', `/attendance/${regId}`, {
    token: stuToken,
    body: { attendanceStatus: 'absent' }
  });
  assert(stuAtt.status === 403, 'Student must not mark attendance');

  // 11. Organizer sends announcement
  const ann = await req('POST', `/notifications/announce/${testEventId}`, {
    token: orgToken,
    body: { title: 'Room Changed', message: 'Moved to Lab 102.' }
  });
  assert(ann.status === 201 && ann.json.data.recipientCount === 1, 'Announcement failed');

  // 12. Analytics endpoints return real counts
  const [stuAn, orgAn, admAn] = await Promise.all([
    req('GET', '/analytics/student', { token: stuToken }),
    req('GET', '/analytics/organizer', { token: orgToken }),
    req('GET', '/analytics/admin', { token: admToken })
  ]);
  assert(stuAn.status === 200 && stuAn.json.data.stats.totalRegistrations >= 1, 'Student analytics failed');
  assert(orgAn.status === 200 && orgAn.json.data.stats.totalEvents >= 1, 'Organizer analytics failed');
  assert(admAn.status === 200 && admAn.json.data.stats.totalUsers >= 8, 'Admin analytics failed');

  // 13. Clean up test event (force delete)
  const del = await req('DELETE', `/events/${testEventId}?force=true`, { token: orgToken });
  assert(del.status === 200, 'Cleanup delete failed');

  console.log('ALL 13 API INTEGRATION CHECKS PASSED!');
}

run()
  .catch(err => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (server) server.close();
    await mongoose.disconnect();
  });
