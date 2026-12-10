'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Plus, Users, Pencil, Trash2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import StatusBadge from '@/components/common/StatusBadge';
import RadialGauge from '@/components/common/RadialGauge';
import api, { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/constants';

export const ORGANIZER_LINKS = [
  { href: '/dashboard/organizer', label: 'Overview & Events' },
  { href: '/dashboard/organizer/events/new', label: 'Create Event' },
  { href: '/dashboard/organizer/profile', label: 'Organizer Profile' }
];

export default function OrganizerDashboardPage() {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({
    totalEvents: 0,
    publishedEvents: 0,
    draftEvents: 0,
    upcomingEvents: 0,
    completedEvents: 0,
    totalRegistrations: 0,
    attendancePercentage: 0
  });
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [evRes, anRes] = await Promise.all([
        api.get('/events?mine=true&limit=50'),
        api.get('/analytics/organizer')
      ]);
      setEvents(evRes.data?.data?.events || []);
      if (anRes.data?.data?.stats) setStats(anRes.data.data.stats);
      setChartData(anRes.data?.data?.registrationsByEvent || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load organizer dashboard'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      load();
    });
  }, [load]);

  const handleStatusChange = async (eventId, nextStatus) => {
    try {
      await api.patch(`/events/${eventId}/status`, { status: nextStatus });
      toast.success(`Event status set to ${nextStatus}`);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Status update failed'));
    }
  };

  const handleDelete = async eventId => {
    try {
      const res = await api.delete(`/events/${eventId}`);
      toast.success(res.data?.message || 'Event updated');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Delete failed'));
    }
  };

  const kpis = [
    { label: 'Total Events', value: stats.totalEvents, color: 'text-[var(--color-ink)]' },
    { label: 'Published', value: stats.publishedEvents, color: 'text-[#047857] dark:text-[#34D399]' },
    { label: 'Drafts', value: stats.draftEvents, color: 'text-[var(--color-ink)]' },
    { label: 'Registrations', value: stats.totalRegistrations, color: 'text-[#0048AA] dark:text-[#86A9FF]' },
    { label: 'Upcoming', value: stats.upcomingEvents, color: 'text-[#0E7490] dark:text-[#22D3EE]' },
    { label: 'Completed', value: stats.completedEvents, color: 'text-[var(--color-ink)]' }
  ];

  return (
    <ProtectedRoute roles={['organizer', 'admin']}>
      <DashboardNav
        eyebrow="Organizer Console"
        title="Events & Capacity Overview"
        subtitle="Create campus events, manage registrations, and track live attendance."
        actions={
          <Link href="/dashboard/organizer/events/new" className="key-btn key-btn--primary text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Event</span>
          </Link>
        }
      />

      <div className="cobalt-container py-8 space-y-8">
        {/* 6 KPI Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {kpis.map(k => (
            <div key={k.label} className="cut-panel p-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
                {k.label}
              </div>
              <div className={`mt-2.5 font-[family-name:var(--font-outlier)] text-3xl font-semibold tabular-nums ${k.color}`}>
                {k.value}
              </div>
            </div>
          ))}
        </div>

        {/* Turnout Gauge + Demand Breakdown Chart */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="cut-panel p-6 lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="eyebrow-label">Turnout Metric</div>
              <h2 className="mt-1 text-xl font-semibold">Overall Attendance Rate</h2>
            </div>

            <div className="my-6 flex justify-center">
              <RadialGauge
                value={stats.attendancePercentage}
                size={168}
                strokeWidth={13}
                sublabel="Avg. Check-In"
              />
            </div>

            <div className="border-t border-[var(--color-rule)] pt-3 text-xs text-[var(--color-muted)]">
              Calculated from marked participant records across your events
            </div>
          </div>

          <div className="cut-panel p-6 lg:col-span-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="eyebrow-label">Demand Breakdown</div>
                <h2 className="mt-1 text-xl font-semibold">Registrations by Event</h2>
              </div>
              <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)] tabular-nums">
                {stats.totalRegistrations} total
              </span>
            </div>

            {chartData.length === 0 ? (
              <div className="mt-8 flex h-56 items-center justify-center text-sm text-[var(--color-muted)]">
                No registration data yet.
              </div>
            ) : (
              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <defs>
                      <linearGradient id="orgCobaltBar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#06B6D4" />
                        <stop offset="100%" stopColor="#0048AA" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-rule)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--color-key-face)',
                        border: '1px solid var(--color-rule)',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="registrations" fill="url(#orgCobaltBar)" radius={[6, 6, 0, 0]} maxBarSize={56} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Event Management Table */}
        <div className="cut-panel overflow-x-auto">
          <div className="flex items-center justify-between border-b border-[var(--color-rule)] px-6 py-4">
            <h2 className="text-lg font-semibold">Your Events</h2>
            <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)] tabular-nums">
              {events.length} total
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-sm text-[var(--color-muted)]">Loading events...</div>
          ) : events.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--color-muted)]">
              You haven&apos;t created any events yet.
            </div>
          ) : (
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
                <tr>
                  <th className="px-6 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Registrations</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {events.map(ev => {
                  const pct = ev.capacity > 0 ? Math.min(100, Math.round(((ev.registeredCount || 0) / ev.capacity) * 100)) : 0;
                  return (
                    <tr key={ev._id} className="hover:bg-[var(--color-paper-2)]/60 transition-colors">
                      <td className="px-6 py-4 font-semibold text-[var(--color-ink)]">
                        <Link href={`/events/${ev._id}`} className="hover:text-[var(--color-accent)] hover:underline">
                          {ev.title}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-xs font-medium text-[var(--color-accent)]">
                        {ev.category}
                      </td>
                      <td className="px-5 py-4 font-[family-name:var(--font-outlier)] text-xs text-[var(--color-ink-2)] tabular-nums">
                        {formatDate(ev.date)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="w-32">
                          <div className="flex items-center justify-between font-[family-name:var(--font-outlier)] text-xs tabular-nums">
                            <span>
                              {ev.registeredCount} / {ev.capacity}
                            </span>
                            <span className="text-[var(--color-muted)]">{pct}%</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-paper-3)]">
                            <div
                              className="h-full rounded-full bg-[#0B5FD8]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={ev.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/dashboard/organizer/events/${ev._id}/participants`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF4FF] dark:bg-[#162447] px-2.5 py-1.5 text-xs font-medium text-[#0048AA] dark:text-[#86A9FF] hover:opacity-90"
                            title="Participants & Attendance"
                          >
                            <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Participants</span>
                          </Link>
                          <Link
                            href={`/dashboard/organizer/events/${ev._id}/edit`}
                            className="key-btn min-h-[30px] px-2.5 text-xs"
                            title="Edit Event"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit</span>
                          </Link>
                          {ev.status === 'draft' ? (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(ev._id, 'registration_open')}
                              className="key-btn key-btn--primary min-h-[30px] px-2.5 text-xs"
                            >
                              Publish
                            </button>
                          ) : ev.status === 'registration_open' ? (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(ev._id, 'registration_closed')}
                              className="key-btn min-h-[30px] px-2.5 text-xs"
                            >
                              Close Reg
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => handleDelete(ev._id)}
                            className="inline-flex items-center justify-center rounded-lg bg-[#FFE4E6] dark:bg-[#881337]/70 px-2.5 py-1.5 text-xs font-medium text-[#BE123C] dark:text-[#FECDD3] hover:opacity-90"
                            title="Cancel or Delete Event"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
