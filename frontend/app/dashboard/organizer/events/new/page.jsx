'use client';

import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import EventForm from '@/components/forms/EventForm';
import { ORGANIZER_LINKS } from '@/app/dashboard/organizer/page';

export default function NewEventPage() {
  return (
    <ProtectedRoute roles={['organizer', 'admin']}>
      <DashboardNav
        title="Create Campus Event"
        subtitle="Configure schedule, registration window, eligibility, and capacity."
        links={ORGANIZER_LINKS}
      />
      <div className="cobalt-container py-8">
        <EventForm mode="create" />
      </div>
    </ProtectedRoute>
  );
}
