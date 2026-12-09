export const EVENT_CATEGORIES = [
  'Technical Events',
  'Hackathons',
  'Workshops',
  'Cultural Events',
  'Sports',
  'Seminars',
  'Competitions',
  'Academic Events',
  'Entrepreneurship Events',
  'Other Campus Activities'
];

export const DEPARTMENTS = [
  'Computer Science',
  'Information Science',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Management & Entrepreneurship',
  'Student Affairs',
  'Physical Education',
  'All Departments'
];

export const YEARS_OF_STUDY = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'];

export const STATUS_LABELS = {
  draft: 'Draft',
  published: 'Published',
  registration_open: 'Registration Open',
  registration_closed: 'Registration Closed',
  ongoing: 'Ongoing',
  completed: 'Completed',
  cancelled: 'Cancelled',
  pending: 'Pending',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
  not_marked: 'Not Marked',
  present: 'Present',
  absent: 'Absent',
  active: 'Active',
  deactivated: 'Deactivated',
  approved: 'Approved',
  pending_review: 'Pending Review'
};

export function formatDate(dateStr) {
  if (!dateStr) return 'TBD';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'TBD';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function getDashboardPath(role) {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'organizer') return '/dashboard/organizer';
  return '/dashboard/student';
}

export function resolveBannerUrl(bannerImage) {
  if (!bannerImage) return '';
  if (bannerImage.startsWith('http://') || bannerImage.startsWith('https://')) return bannerImage;
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '');
  return `${apiBase}${bannerImage.startsWith('/') ? '' : '/'}${bannerImage}`;
}
