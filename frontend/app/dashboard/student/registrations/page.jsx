'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import StatusBadge from '@/components/common/StatusBadge';
import { STUDENT_LINKS } from '@/app/dashboard/student/page';
import api, { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/constants';

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/registrations/my');
      setRegistrations(res.data?.data?.registrations || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load registrations'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      load();
    });
  }, [load]);

  const handleCancel = async regId => {
    try {
      await api.delete(`/registrations/${regId}`);
      toast.success('Registration cancelled');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to cancel registration'));
    }
  };

  return (
    <ProtectedRoute roles={['student']}>
      <DashboardNav
        title="My Registrations"
        subtitle="Track registration confirmations, approval status, and attendance."
        links={STUDENT_LINKS}
      />

      <div className="cobalt-container py-8">
        <div className="cut-panel overflow-x-auto">
          {loading ? (
            <div className="p-8 text-sm text-[var(--color-muted)]">Loading registrations...</div>
          ) : registrations.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-[var(--color-muted)]">
                You haven&apos;t registered for any events yet.
              </p>
              <Link href="/events" className="key-btn key-btn--primary mt-4 text-sm">
                Explore Events
              </Link>
            </div>
          ) : (
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] text-xs font-medium text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Event Date</th>
                  <th className="px-5 py-3.5">Venue</th>
                  <th className="px-5 py-3.5">Registered On</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Attendance</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {registrations.map(reg => {
                  const ev = reg.eventId;
                  const canCancel =
                    ['pending', 'confirmed'].includes(reg.registrationStatus) &&
                    ev &&
                    ev.status !== 'completed';
                  return (
                    <tr key={reg._id} className="hover:bg-[var(--color-paper-2)]/50">
                      <td className="px-5 py-4 font-medium text-[var(--color-ink)]">
                        {ev ? (
                          <Link href={`/events/${ev._id}`} className="hover:text-[var(--color-accent)] hover:underline">
                            {ev.title}
                          </Link>
                        ) : (
                          'Deleted Event'
                        )}
                      </td>
                      <td className="px-5 py-4 text-[var(--color-ink-2)]">
                        {ev ? formatDate(ev.date) : '—'}
                      </td>
                      <td className="px-5 py-4 text-[var(--color-ink-2)]">{ev?.venue || '—'}</td>
                      <td className="px-5 py-4 font-mono text-xs text-[var(--color-muted)]">
                        {formatDate(reg.registeredAt)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={reg.registrationStatus} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={reg.attendanceStatus} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {ev ? (
                            <Link href={`/events/${ev._id}`} className="key-btn min-h-[32px] px-2.5 text-xs">
                              View
                            </Link>
                          ) : null}
                          {canCancel ? (
                            <button
                              type="button"
                              onClick={() => handleCancel(reg._id)}
                              className="key-btn min-h-[32px] px-2.5 text-xs text-[var(--color-danger)]"
                            >
                              Cancel
                            </button>
                          ) : null}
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
