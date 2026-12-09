const { z } = require('zod');
const { EVENT_CATEGORIES, EVENT_STATUSES } = require('../models/Event');

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
    email: z.string().email('Enter a valid college email address'),
    USN: z.string().min(3, 'Student USN / ID is required').max(30),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
    department: z.string().min(2, 'Department is required').max(80),
    year: z.string().min(1, 'Year of study is required').max(30)
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required')
});

const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  department: z.string().min(2).max(80).optional(),
  year: z.string().max(30).optional(),
  USN: z.string().max(30).optional(),
  profileImage: z.string().max(500).optional()
});

const createOrganizerSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8),
  department: z.string().min(2).max(80),
  USN: z.string().max(30).optional(),
  year: z.string().max(30).optional(),
  role: z.enum(['organizer', 'admin']).default('organizer')
});

const scheduleItemSchema = z.object({
  time: z.string().min(1),
  activity: z.string().min(1)
});

const eventSchema = z.object({
  title: z.string().min(4, 'Title must be at least 4 characters').max(160),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  objectives: z.string().optional().default(''),
  category: z.enum(EVENT_CATEGORIES),
  bannerImage: z.string().optional().default(''),
  date: z.string().refine(v => !Number.isNaN(Date.parse(v)), 'Valid event date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  venue: z.string().min(2, 'Venue is required'),
  department: z.string().min(2, 'Department is required'),
  registrationStart: z.string().refine(v => !Number.isNaN(Date.parse(v)), 'Valid registration start date is required'),
  registrationDeadline: z.string().refine(v => !Number.isNaN(Date.parse(v)), 'Valid registration deadline is required'),
  capacity: z.coerce.number().int().min(1, 'Capacity must be at least 1').max(10000),
  eligibility: z.string().optional().default('Open to all students'),
  eligibleDepartments: z.array(z.string()).optional().default([]),
  schedule: z.array(scheduleItemSchema).optional().default([]),
  contactInformation: z.string().min(3, 'Contact information is required'),
  status: z.enum(EVENT_STATUSES).optional().default('draft'),
  requiresApproval: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false)
});

const updateEventSchema = eventSchema.partial();

const announcementSchema = z.object({
  title: z.string().min(3).max(140),
  message: z.string().min(5).max(600)
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  createOrganizerSchema,
  eventSchema,
  updateEventSchema,
  announcementSchema
};
