'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import StatusBadge from '@/components/common/StatusBadge';
import { STUDENT_LINKS } from '@/app/dashboard/student/page';
import api from '@/lib/api';
import { formatDate } from '@/lib/constants';

export default function ParticipationHistoryPage() {
  const [completedRegs, setCompletedRegs] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [regRes, anRes] = await Promise.all([
          api.get('/registrations/my'),
          api.get('/analytics/student')
        ]);
        if (!active) return;
        const all = regRes.data?.data?.registrations || [];
        setCompletedRegs(
          all.filter(
            r => r.registrationStatus !== 'cancelled' && r.eventId && r.eventId.status === 'completed'
          )
        );
        setCategoryBreakdown(anRes.data?.data?.categoryBreakdown || []);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <ProtectedRoute roles={['student']}>
      <DashboardNav
        title="Participation History"
        subtitle="Verified record of completed campus events and attendance."
        links={STUDENT_LINKS}
      />

      <div className="cobalt-container py-8 space-y-8">
        <div className="cut-panel overflow-x-auto">
          {loading ? (
            <div className="p-8 text-sm text-[var(--color-muted)]">Loading history...</div>
          ) : completedRegs.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--color-muted)]">
              No completed events in your participation history yet.
            </div>
          ) : (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] text-xs font-medium text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Venue</th>
                  <th className="px-5 py-3.5">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {completedRegs.map(reg => (
                  <tr key={reg._id}>
                    <td className="px-5 py-4 font-medium">
                      <Link
                        href={`/events/${reg.eventId._id}`}
                        className="hover:text-[var(--color-accent)] hover:underline"
                      >
                        {reg.eventId.title}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-[var(--color-ink-2)]">{reg.eventId.category}</td>
                    <td className="px-5 py-4 text-[var(--color-ink-2)]">{formatDate(reg.eventId.date)}</td>
                    <td className="px-5 py-4 text-[var(--color-ink-2)]">{reg.eventId.venue}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={reg.attendanceStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {categoryBreakdown.length > 0 ? (
          <div className="cut-panel p-6">
            <h2 className="text-lg font-semibold">Activity by Category</h2>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-rule)" />
                  <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'var(--color-muted)' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--color-muted)' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : null}
      </div>
    </ProtectedRoute>
  );
}
