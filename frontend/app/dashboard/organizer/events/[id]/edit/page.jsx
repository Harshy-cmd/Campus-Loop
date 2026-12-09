'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import EventForm from '@/components/forms/EventForm';
import { ORGANIZER_LINKS } from '@/app/dashboard/organizer/page';
import api, { getErrorMessage } from '@/lib/api';

export default function EditEventPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get(`/events/${id}`);
        if (active) setEvent(res.data?.data?.event || null);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load event'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <ProtectedRoute roles={['organizer', 'admin']}>
      <DashboardNav
        title="Edit Event"
        subtitle={event ? event.title : 'Update event details'}
        links={ORGANIZER_LINKS}
      />
      <div className="cobalt-container py-8">
        {loading ? (
          <div className="cut-panel p-8 text-sm text-[var(--color-muted)]">Loading event...</div>
        ) : event ? (
          <EventForm mode="edit" initialEvent={event} />
        ) : (
          <div className="cut-panel p-8 text-sm text-[var(--color-danger)]">Event not found.</div>
        )}
      </div>
    </ProtectedRoute>
  );
}
