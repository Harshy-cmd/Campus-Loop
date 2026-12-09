'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, Calendar, CheckCircle2, Hourglass, Ticket } from 'lucide-react';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import StatusBadge from '@/components/common/StatusBadge';
import EventCard from '@/components/events/EventCard';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { formatDate } from '@/lib/constants';

export const STUDENT_LINKS = [
  { href: '/dashboard/student', label: 'Overview' },
  { href: '/dashboard/student/registrations', label: 'My Registrations' },
  { href: '/dashboard/student/history', label: 'Participation History' },
  { href: '/dashboard/student/notifications', label: 'Notifications' },
  { href: '/dashboard/student/profile', label: 'Profile' }
];

function Sparkline({ color, points }) {
  return (
    <svg width="64" height="24" viewBox="0 0 64 24" fill="none" aria-hidden="true">
      <polyline
        points={points}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalRegistrations: 0,
    upcomingCount: 0,
    completedCount: 0,
    pendingCount: 0,
    attendedCount: 0
  });
  const [registrations, setRegistrations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [anRes, regRes, notifRes, evRes] = await Promise.all([
          api.get('/analytics/student'),
          api.get('/registrations/my'),
          api.get('/notifications'),
          api.get('/events?status=registration_open&limit=3')
        ]);
        if (!active) return;
        if (anRes.data?.data?.stats) setStats(anRes.data.data.stats);
        setRegistrations(regRes.data?.data?.registrations || []);
        setNotifications((notifRes.data?.data?.notifications || []).slice(0, 3));
        setRecommended(evRes.data?.data?.events || []);
      } catch {
        // handled gracefully
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const upcomingRegs = registrations.filter(
    r =>
      r.registrationStatus !== 'cancelled' &&
      r.eventId &&
      ['published', 'registration_open', 'registration_closed', 'ongoing'].includes(r.eventId.status)
  );

  const kpis = [
    {
      label: 'Total Registrations',
      value: stats.totalRegistrations,
      Icon: Ticket,
      badgeBg: 'bg-[#EEF4FF] text-[#0048AA] dark:bg-[#162447] dark:text-[#86A9FF]',
      sparkColor: '#0B5FD8',
      points: '2,18 16,14 28,16 42,8 62,5'
    },
    {
      label: 'Upcoming',
      value: stats.upcomingCount,
      Icon: Calendar,
      badgeBg: 'bg-[#CFFAFE] text-[#0E7490] dark:bg-[#0E4A59] dark:text-[#22D3EE]',
      sparkColor: '#06B6D4',
      points: '2,19 18,15 32,12 48,14 62,6'
    },
    {
      label: 'Completed',
      value: stats.completedCount,
      Icon: CheckCircle2,
      badgeBg: 'bg-[#D1FAE5] text-[#047857] dark:bg-[#064E3B] dark:text-[#34D399]',
      sparkColor: '#047857',
      points: '2,20 18,17 34,12 48,9 62,5'
    },
    {
      label: 'Pending Approval',
      value: stats.pendingCount,
      Icon: Hourglass,
      badgeBg: 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#78350F] dark:text-[#FBBF24]',
      sparkColor: '#B45309',
      points: '2,14 20,16 36,16 50,12 62,10'
    }
  ];

  return (
    <ProtectedRoute roles={['student']}>
      <DashboardNav
        eyebrow="Student Workspace"
        title={`Welcome, ${user?.fullName || 'Student'}`}
        subtitle={
          <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3 py-1 font-[family-name:var(--font-outlier)] text-xs text-[var(--color-ink-2)]">
            {user?.USN ? <span className="font-semibold text-[var(--color-accent)]">{user.USN}</span> : null}
            {user?.department ? <span>· {user.department}</span> : null}
            {user?.year ? <span>· {user.year}</span> : null}
          </span>
        }
        actions={
          <Link href="/dashboard/student/registrations" className="key-btn key-btn--primary text-sm">
            <Ticket className="h-4 w-4" aria-hidden="true" />
            <span>Manage Registrations</span>
          </Link>
        }
      />

      <div className="cobalt-container py-8 space-y-8">
        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map(item => {
            const Icon = item.Icon;
            return (
              <div key={item.label} className="cut-panel p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
                    {item.label}
                  </span>
                  <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${item.badgeBg}`}>
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div className="font-[family-name:var(--font-outlier)] text-3xl font-semibold tabular-nums text-[var(--color-ink)]">
                    {item.value}
                  </div>
                  <Sparkline color={item.sparkColor} points={item.points} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Schedule + Notifications */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="cut-panel p-6 lg:col-span-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="eyebrow-label">Schedule</div>
                <h2 className="mt-1 text-xl font-semibold">Upcoming Registered Events</h2>
              </div>
              <Link
                href="/dashboard/student/registrations"
                className="text-xs font-medium text-[var(--color-accent)] hover:underline"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <p className="mt-4 text-sm text-[var(--color-muted)]">Loading...</p>
            ) : upcomingRegs.length === 0 ? (
              <div className="mt-6 text-sm text-[var(--color-muted)]">
                You have no upcoming event registrations.{' '}
                <Link href="/events" className="text-[var(--color-accent)] hover:underline">
                  Explore events
                </Link>
                .
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[var(--color-rule)]">
                {upcomingRegs.slice(0, 5).map(reg => (
                  <div
                    key={reg._id}
                    className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/events/${reg.eventId._id}`}
                        className="font-semibold text-sm text-[var(--color-ink)] hover:text-[var(--color-accent)] hover:underline"
                      >
                        {reg.eventId.title}
                      </Link>
                      <div className="mt-1 font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)] tabular-nums">
                        {formatDate(reg.eventId.date)} · {reg.eventId.startTime} · {reg.eventId.venue}
                      </div>
                    </div>
                    <StatusBadge status={reg.registrationStatus} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="cut-panel p-6 lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="eyebrow-label">Updates</div>
                <h2 className="mt-1 text-xl font-semibold">Recent Notifications</h2>
              </div>
              <Link
                href="/dashboard/student/notifications"
                className="text-xs font-medium text-[var(--color-accent)] hover:underline"
              >
                Open Center
              </Link>
            </div>

            {notifications.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--color-muted)]">No notifications yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {notifications.map(n => (
                  <div
                    key={n._id}
                    className={`rounded-lg border p-3.5 ${
                      n.isRead
                        ? 'border-[var(--color-rule)] bg-[var(--color-paper-2)]'
                        : 'border-[#0B5FD8]/30 bg-[#EEF4FF]/60 dark:bg-[#162447]/60'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Bell className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[var(--color-ink)]">{n.title}</div>
                        <p className="mt-1 text-xs text-[var(--color-ink-2)]">{n.message}</p>
                        <div className="mt-1.5 font-[family-name:var(--font-outlier)] text-[11px] text-[var(--color-muted)]">
                          {formatDate(n.createdAt)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Open for Registration */}
        <div>
          <div className="flex items-end justify-between gap-3 mb-4">
            <div>
              <div className="eyebrow-label">Discover</div>
              <h2 className="mt-1 text-xl font-semibold">Open for Registration</h2>
            </div>
            <Link href="/events" className="text-xs font-medium text-[var(--color-accent)] hover:underline">
              Browse directory
            </Link>
          </div>
          {recommended.length === 0 ? (
            <div className="cut-panel p-6 text-sm text-[var(--color-muted)]">
              No open events available right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommended.map(ev => (
                <EventCard key={ev._id} event={ev} />
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
