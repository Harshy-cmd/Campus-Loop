require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');

async function seed() {
  await connectDB();

  console.log('Clearing existing CampusLoop data...');
  await Promise.all([
    Notification.deleteMany({}),
    Registration.deleteMany({}),
    Event.deleteMany({}),
    User.deleteMany({})
  ]);

  const saltRounds = 10;
  const [adminHash, orgHash, studentHash] = await Promise.all([
    bcrypt.hash('Admin@1234', saltRounds),
    bcrypt.hash('Organizer@1234', saltRounds),
    bcrypt.hash('Student@1234', saltRounds)
  ]);

  const users = await User.insertMany([
    {
      fullName: 'Dr. Kavitha Rao',
      email: 'admin@campusloop.edu',
      passwordHash: adminHash,
      USN: 'ADM001',
      department: 'Administration',
      year: 'Staff',
      role: 'admin',
      accountStatus: 'active'
    },
    {
      fullName: 'Aarav Kulkarni',
      email: 'organizer@campusloop.edu',
      passwordHash: orgHash,
      USN: 'ORG101',
      department: 'Computer Science',
      year: 'Faculty Advisor',
      role: 'organizer',
      accountStatus: 'active'
    },
    {
      fullName: 'Meera Nair',
      email: 'robotics@campusloop.edu',
      passwordHash: orgHash,
      USN: 'ORG102',
      department: 'Electronics & Communication',
      year: 'Club Lead',
      role: 'organizer',
      accountStatus: 'active'
    },
    {
      fullName: 'Rohan Sharma',
      email: 'student@campusloop.edu',
      passwordHash: studentHash,
      USN: '1CL23CS045',
      department: 'Computer Science',
      year: '3rd Year',
      role: 'student',
      accountStatus: 'active'
    },
    {
      fullName: 'Ananya Deshmukh',
      email: 'ananya.d@campusloop.edu',
      passwordHash: studentHash,
      USN: '1CL23CS012',
      department: 'Computer Science',
      year: '3rd Year',
      role: 'student',
      accountStatus: 'active'
    },
    {
      fullName: 'Vikram Patel',
      email: 'vikram.p@campusloop.edu',
      passwordHash: studentHash,
      USN: '1CL22EC089',
      department: 'Electronics & Communication',
      year: '4th Year',
      role: 'student',
      accountStatus: 'active'
    },
    {
      fullName: 'Sneha Iyer',
      email: 'sneha.i@campusloop.edu',
      passwordHash: studentHash,
      USN: '1CL24IS033',
      department: 'Information Science',
      year: '2nd Year',
      role: 'student',
      accountStatus: 'active'
    },
    {
      fullName: 'Karthik Menon',
      email: 'karthik.m@campusloop.edu',
      passwordHash: studentHash,
      USN: '1CL23ME061',
      department: 'Mechanical Engineering',
      year: '3rd Year',
      role: 'student',
      accountStatus: 'active'
    }
  ]);

  const [admin, org1, org2, stu1, stu2, stu3, stu4, stu5] = users;

  const now = new Date();
  const daysFromNow = d => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  const eventsData = [
    {
      title: 'HackLoop 2026: 36-Hour Campus Hackathon',
      description:
        'Build practical software and hardware solutions for campus sustainability, student productivity, and local civic challenges. Teams of 2 to 4 compete across three tracks with mentorship from alumni engineers.',
      objectives:
        'Encourage cross-department collaboration, rapid prototyping, and production deployment under real constraints.',
      category: 'Hackathons',
      date: daysFromNow(10),
      startTime: '09:00',
      endTime: '21:00',
      venue: 'Main Innovation Auditorium',
      department: 'Computer Science',
      organizerId: org1._id,
      registrationStart: daysFromNow(-10),
      registrationDeadline: daysFromNow(8),
      capacity: 120,
      registeredCount: 3,
      eligibility: 'Open to all undergraduate and postgraduate students',
      schedule: [
        { time: '09:00', activity: 'Check-in & Problem Statement Briefing' },
        { time: '11:00', activity: 'Sprint 1 & Mentor Office Hours' },
        { time: '18:00', activity: 'Mid-point Architecture Review' }
      ],
      contactInformation: 'hackloop@campusloop.edu · +91 98450 11223',
      status: 'registration_open',
      requiresApproval: false,
      isFeatured: true,
      moderationStatus: 'approved'
    },
    {
      title: 'Distributed Systems & API Reliability Workshop',
      description:
        'Hands-on technical workshop covering idempotency keys, rate limiting, circuit breakers, and structured observability using Node.js and MongoDB.',
      objectives: 'Equip students with production backend patterns used in modern SaaS systems.',
      category: 'Workshops',
      date: daysFromNow(5),
      startTime: '14:00',
      endTime: '17:30',
      venue: 'CS Seminar Hall B-204',
      department: 'Computer Science',
      organizerId: org1._id,
      registrationStart: daysFromNow(-7),
      registrationDeadline: daysFromNow(4),
      capacity: 60,
      registeredCount: 2,
      eligibility: '2nd Year and above · Bring a laptop with Node 20+',
      schedule: [
        { time: '14:00', activity: 'Failure Modes in Campus-Scale APIs' },
        { time: '15:30', activity: 'Hands-on Lab: Atomic Updates & Rate Limiters' }
      ],
      contactInformation: 'aarav.k@campusloop.edu',
      status: 'registration_open',
      requiresApproval: false,
      isFeatured: true,
      moderationStatus: 'approved'
    },
    {
      title: 'Autonomous Rover & Embedded Control Lab',
      description:
        'Design and tune PID motor controllers and ultrasonic obstacle avoidance on ROS2-compatible rover kits provided by the Robotics Society.',
      objectives: 'Bridge control theory with physical embedded hardware.',
      category: 'Technical Events',
      date: daysFromNow(14),
      startTime: '10:00',
      endTime: '16:00',
      venue: 'Robotics & Mechatronics Bay',
      department: 'Electronics & Communication',
      organizerId: org2._id,
      registrationStart: daysFromNow(-5),
      registrationDeadline: daysFromNow(12),
      capacity: 40,
      registeredCount: 2,
      eligibility: 'ECE, EEE, ME, and CS students',
      schedule: [
        { time: '10:00', activity: 'Hardware Kit Distribution & Pinout Intro' },
        { time: '13:30', activity: 'Track Navigation Trials' }
      ],
      contactInformation: 'robotics@campusloop.edu',
      status: 'registration_open',
      requiresApproval: true,
      isFeatured: true,
      moderationStatus: 'approved'
    },
    {
      title: 'KalaUtsav Annual Cultural Evening',
      description:
        'An evening celebrating student music, classical and contemporary dance, theatre, and visual art installations across the central amphitheatre.',
      objectives: 'Showcase campus artistic talent and foster community spirit.',
      category: 'Cultural Events',
      date: daysFromNow(20),
      startTime: '17:30',
      endTime: '21:30',
      venue: 'Open Air Amphitheatre',
      department: 'Student Affairs',
      organizerId: org2._id,
      registrationStart: daysFromNow(-3),
      registrationDeadline: daysFromNow(18),
      capacity: 300,
      registeredCount: 1,
      eligibility: 'Open to all students and faculty',
      schedule: [
        { time: '17:30', activity: 'Acoustic & Choir Opening' },
        { time: '19:00', activity: 'Stage Theatre & Dance Showcase' }
      ],
      contactInformation: 'cultural@campusloop.edu',
      status: 'published',
      requiresApproval: false,
      isFeatured: false,
      moderationStatus: 'approved'
    },
    {
      title: 'Founder Fireside: Zero to Campus SaaS',
      description:
        'Alumni founders share candid lessons on customer discovery, pricing, legal incorporation, and balancing coursework while shipping a real product.',
      objectives: 'Demystify early-stage entrepreneurship for student builders.',
      category: 'Entrepreneurship Events',
      date: daysFromNow(7),
      startTime: '16:00',
      endTime: '18:00',
      venue: 'Incubation Center Auditorium',
      department: 'Management & Entrepreneurship',
      organizerId: org1._id,
      registrationStart: daysFromNow(-6),
      registrationDeadline: daysFromNow(6),
      capacity: 90,
      registeredCount: 1,
      eligibility: 'Open to all departments',
      schedule: [
        { time: '16:00', activity: 'Panel Conversation' },
        { time: '17:15', activity: 'Open Q&A and Pitch Clinic' }
      ],
      contactInformation: 'ecell@campusloop.edu',
      status: 'registration_open',
      requiresApproval: false,
      isFeatured: false,
      moderationStatus: 'approved'
    },
    {
      title: 'Inter-Departmental Badminton Championship',
      description:
        'Knockout singles and doubles tournament across men’s and women’s divisions with certified university referees.',
      objectives: 'Promote campus fitness and inter-departmental sportsmanship.',
      category: 'Sports',
      date: daysFromNow(16),
      startTime: '08:30',
      endTime: '18:00',
      venue: 'Indoor Sports Complex',
      department: 'Physical Education',
      organizerId: org2._id,
      registrationStart: daysFromNow(-2),
      registrationDeadline: daysFromNow(13),
      capacity: 64,
      registeredCount: 1,
      eligibility: 'Valid student ID required on court',
      schedule: [
        { time: '08:30', activity: 'Qualifying Rounds' },
        { time: '15:00', activity: 'Semi-Finals & Finals' }
      ],
      contactInformation: 'sports@campusloop.edu',
      status: 'registration_open',
      requiresApproval: false,
      isFeatured: false,
      moderationStatus: 'approved'
    },
    {
      title: 'Quantum Computing Foundations Seminar',
      description:
        'Faculty-led seminar introducing qubits, quantum gates, and Shor’s algorithm with interactive Qiskit circuit demonstrations.',
      objectives: 'Introduce undergraduate students to quantum information science.',
      category: 'Seminars',
      date: daysFromNow(-12),
      startTime: '15:00',
      endTime: '17:00',
      venue: 'Physics Lecture Theatre 1',
      department: 'Computer Science',
      organizerId: org1._id,
      registrationStart: daysFromNow(-30),
      registrationDeadline: daysFromNow(-14),
      capacity: 80,
      registeredCount: 4,
      eligibility: 'Open to all science and engineering students',
      schedule: [
        { time: '15:00', activity: 'Linear Algebra Refresher & Qubits' },
        { time: '16:15', activity: 'Live Qiskit Simulation' }
      ],
      contactInformation: 'aarav.k@campusloop.edu',
      status: 'completed',
      requiresApproval: false,
      isFeatured: false,
      moderationStatus: 'approved'
    },
    {
      title: 'CodeSprint Algorithmic Contest',
      description:
        'Three-hour competitive programming contest featuring six algorithmic challenges ranked by time and memory efficiency.',
      objectives: 'Sharpen problem-solving and data structures proficiency.',
      category: 'Competitions',
      date: daysFromNow(-5),
      startTime: '10:00',
      endTime: '13:00',
      venue: 'Central Computing Lab 3',
      department: 'Information Science',
      organizerId: org1._id,
      registrationStart: daysFromNow(-20),
      registrationDeadline: daysFromNow(-6),
      capacity: 50,
      registeredCount: 3,
      eligibility: 'All undergraduate students',
      schedule: [
        { time: '10:00', activity: 'Contest Window Opens' },
        { time: '13:00', activity: 'Editorial Walkthrough & Awards' }
      ],
      contactInformation: 'codesprint@campusloop.edu',
      status: 'completed',
      requiresApproval: false,
      isFeatured: false,
      moderationStatus: 'approved'
    },
    {
      title: 'Annual Research Paper Symposium (Draft)',
      description:
        'Call for undergraduate research abstracts in AI safety, renewable microgrids, and sustainable materials.',
      objectives: 'Prepare students for peer-reviewed conference submissions.',
      category: 'Academic Events',
      date: daysFromNow(30),
      startTime: '09:30',
      endTime: '16:30',
      venue: 'Central Library Conference Room',
      department: 'Computer Science',
      organizerId: org1._id,
      registrationStart: daysFromNow(1),
      registrationDeadline: daysFromNow(25),
      capacity: 100,
      registeredCount: 0,
      eligibility: '3rd and 4th Year students',
      schedule: [],
      contactInformation: 'research@campusloop.edu',
      status: 'draft',
      requiresApproval: false,
      isFeatured: false,
      moderationStatus: 'approved'
    }
  ];

  const events = await Event.insertMany(eventsData);
  const [hackloop, workshop, rover, cultural, founder, badminton, quantum, codesprint] = events;

  const registrations = await Registration.insertMany([
    // Upcoming events
    { studentId: stu1._id, eventId: hackloop._id, registrationStatus: 'confirmed', attendanceStatus: 'not_marked' },
    { studentId: stu2._id, eventId: hackloop._id, registrationStatus: 'confirmed', attendanceStatus: 'not_marked' },
    { studentId: stu3._id, eventId: hackloop._id, registrationStatus: 'confirmed', attendanceStatus: 'not_marked' },

    { studentId: stu1._id, eventId: workshop._id, registrationStatus: 'confirmed', attendanceStatus: 'not_marked' },
    { studentId: stu4._id, eventId: workshop._id, registrationStatus: 'confirmed', attendanceStatus: 'not_marked' },

    { studentId: stu1._id, eventId: rover._id, registrationStatus: 'pending', attendanceStatus: 'not_marked' },
    { studentId: stu3._id, eventId: rover._id, registrationStatus: 'confirmed', attendanceStatus: 'not_marked' },

    { studentId: stu2._id, eventId: cultural._id, registrationStatus: 'confirmed', attendanceStatus: 'not_marked' },
    { studentId: stu5._id, eventId: founder._id, registrationStatus: 'confirmed', attendanceStatus: 'not_marked' },
    { studentId: stu5._id, eventId: badminton._id, registrationStatus: 'confirmed', attendanceStatus: 'not_marked' },

    // Completed events with attendance marked
    {
      studentId: stu1._id,
      eventId: quantum._id,
      registrationStatus: 'confirmed',
      attendanceStatus: 'present',
      attendanceMarkedAt: daysFromNow(-12)
    },
    {
      studentId: stu2._id,
      eventId: quantum._id,
      registrationStatus: 'confirmed',
      attendanceStatus: 'present',
      attendanceMarkedAt: daysFromNow(-12)
    },
    {
      studentId: stu3._id,
      eventId: quantum._id,
      registrationStatus: 'confirmed',
      attendanceStatus: 'absent',
      attendanceMarkedAt: daysFromNow(-12)
    },
    {
      studentId: stu4._id,
      eventId: quantum._id,
      registrationStatus: 'confirmed',
      attendanceStatus: 'present',
      attendanceMarkedAt: daysFromNow(-12)
    },
    {
      studentId: stu1._id,
      eventId: codesprint._id,
      registrationStatus: 'confirmed',
      attendanceStatus: 'present',
      attendanceMarkedAt: daysFromNow(-5)
    },
    {
      studentId: stu2._id,
      eventId: codesprint._id,
      registrationStatus: 'confirmed',
      attendanceStatus: 'present',
      attendanceMarkedAt: daysFromNow(-5)
    },
    {
      studentId: stu4._id,
      eventId: codesprint._id,
      registrationStatus: 'confirmed',
      attendanceStatus: 'absent',
      attendanceMarkedAt: daysFromNow(-5)
    }
  ]);

  await Notification.insertMany([
    {
      userId: stu1._id,
      title: 'Registration Confirmed',
      message: 'Your seat for HackLoop 2026: 36-Hour Campus Hackathon is confirmed.',
      type: 'registration',
      relatedEventId: hackloop._id,
      isRead: false
    },
    {
      userId: stu1._id,
      title: 'Registration Pending Approval',
      message: 'Your registration for Autonomous Rover & Embedded Control Lab is awaiting organizer approval.',
      type: 'status_update',
      relatedEventId: rover._id,
      isRead: false
    },
    {
      userId: stu1._id,
      title: 'Attendance Recorded',
      message: 'You were marked Present for CodeSprint Algorithmic Contest.',
      type: 'reminder',
      relatedEventId: codesprint._id,
      isRead: true
    }
  ]);

  console.log(`Seeded ${users.length} users, ${events.length} events, ${registrations.length} registrations.`);
  console.log('Demo Accounts:');
  console.log('  Admin:     admin@campusloop.edu / Admin@1234');
  console.log('  Organizer: organizer@campusloop.edu / Organizer@1234');
  console.log('  Student:   student@campusloop.edu / Student@1234');

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
