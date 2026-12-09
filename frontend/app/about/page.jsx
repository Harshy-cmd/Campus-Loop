import Link from 'next/link';
import { ShieldCheck, Users, Calendar } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="cobalt-container py-12 md:py-16">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">About CampusLoop</h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--color-ink-2)]">
          CampusLoop replaces fragmented chat groups, informal posters, and manual spreadsheets with
          a single verifiable campus event platform. Every listing, registration, seat limit, and
          attendance record is backed by a structured database and role-based access control.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="cut-panel p-6">
          <Calendar className="h-5 w-5 text-[var(--color-accent)]" />
          <h2 className="mt-4 text-xl font-semibold">Students</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">
            Discover upcoming campus activities, register with instant seat confirmation, receive
            in-app schedule updates, and keep a permanent participation history.
          </p>
        </div>

        <div className="cut-panel p-6">
          <Users className="h-5 w-5 text-[var(--color-accent)]" />
          <h2 className="mt-4 text-xl font-semibold">Organizers</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">
            Publish events with custom schedules and capacity limits, approve registrants, mark
            attendance, export CSV rosters, and send event announcements.
          </p>
        </div>

        <div className="cut-panel p-6">
          <ShieldCheck className="h-5 w-5 text-[var(--color-accent)]" />
          <h2 className="mt-4 text-xl font-semibold">Administrators</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">
            Provision verified organizer accounts, moderate event publications, manage user account
            status, and monitor campus-wide analytics.
          </p>
        </div>
      </div>

      <div id="organizer-access" className="cut-panel mt-10 p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">Requesting Organizer Access</h2>
        <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
          To prevent unauthorized event publications, organizer accounts are provisioned exclusively
          by CampusLoop Administrators. Faculty advisors and registered club leads can request
          provisioning through the Student Affairs Desk (<span className="font-mono">events@campusloop.edu</span>),
          or sign in using an administrator-issued organizer account.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/login" className="key-btn key-btn--primary text-sm">
            Organizer Sign In
          </Link>
          <Link href="/events" className="key-btn text-sm">
            Explore Events
          </Link>
        </div>
      </div>
    </div>
  );
}
