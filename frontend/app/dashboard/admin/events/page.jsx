'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Star, Trash2 } from 'lucide-react';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import StatusBadge from '@/components/common/StatusBadge';
import { ADMIN_LINKS } from '@/app/dashboard/admin/page';
import api, { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/constants';

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/events?all=true&limit=50');
      setEvents(res.data?.data?.events || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      load();
    });
  }, [load]);

  const updateModeration = async (eventId, moderationStatus) => {
    try {
      await api.patch(`/events/${eventId}/status`, { moderationStatus });
      toast.success(`Moderation set to ${moderationStatus}`);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Moderation update failed'));
    }
  };

  const toggleFeatured = async (eventId, current) => {
    try {
      await api.patch(`/events/${eventId}/status`, { isFeatured: !current });
      toast.success(!current ? 'Event featured' : 'Removed from featured');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update featured status'));
    }
  };

  const removeEvent = async eventId => {
    try {
      const res = await api.delete(`/events/${eventId}`);
      toast.success(res.data?.message || 'Event updated');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Remove failed'));
    }
  };

  return (
    <ProtectedRoute roles={['admin']}>
      <DashboardNav
        title="Event Moderation"
        subtitle="Approve, feature, or remove campus events across all organizers."
        links={ADMIN_LINKS}
      />

      <div className="cobalt-container py-8">
        <div className="cut-panel overflow-x-auto">
          {loading ? (
            <div className="p-8 text-sm text-[var(--color-muted)]">Loading events...</div>
          ) : (
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] text-xs font-medium text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Organizer</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Moderation</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {events.map(ev => (
                  <tr key={ev._id}>
                    <td className="px-5 py-4 font-medium">
                      <Link href={`/events/${ev._id}`} className="hover:text-[var(--color-accent)] hover:underline">
                        {ev.title}
                      </Link>
                      <div className="text-xs text-[var(--color-muted)]">{ev.category}</div>
                    </td>
                    <td className="px-5 py-4 text-[var(--color-ink-2)]">
                      {ev.organizerId?.fullName || 'Unknown'}
                    </td>
                    <td className="px-5 py-4 text-[var(--color-ink-2)]">{formatDate(ev.date)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={ev.status} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={ev.moderationStatus} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(ev._id, ev.isFeatured)}
                          className={`key-btn min-h-[30px] px-2.5 text-xs ${
                            ev.isFeatured ? 'key-btn--primary' : ''
                          }`}
                          title="Toggle Featured"
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                        {ev.moderationStatus !== 'approved' ? (
                          <button
                            type="button"
                            onClick={() => updateModeration(ev._id, 'approved')}
                            className="key-btn min-h-[30px] px-2.5 text-xs text-[var(--color-success)]"
                          >
                            Approve
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateModeration(ev._id, 'rejected')}
                            className="key-btn min-h-[30px] px-2.5 text-xs text-[var(--color-warn)]"
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeEvent(ev._id)}
                          className="key-btn min-h-[30px] px-2.5 text-xs text-[var(--color-danger)]"
                          title="Cancel or Delete Event"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
