'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  UserCheck,
  Mail,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { formatDate, resolveBannerUrl } from '@/lib/constants';
import StatusBadge from '@/components/common/StatusBadge';
import CometDialPanel from '@/components/common/CometDialPanel';

export default function EventDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [myRegistration, setMyRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadEvent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data?.data?.event || null);
      setMyRegistration(res.data?.data?.myRegistration || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load event details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadEvent();
    });
  }, [loadEvent]);

  const handleRegister = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/registrations/${id}`);
      toast.success(res.data?.message || 'Registered successfully');
      await loadEvent();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!myRegistration) return;
    setSubmitting(true);
    try {
      await api.delete(`/registrations/${myRegistration._id}`);
      toast.success('Registration cancelled');
      await loadEvent();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not cancel registration'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="cobalt-container py-12">
        <div className="cut-panel h-80 animate-pulse bg-[var(--color-paper-2)]" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="cobalt-container py-16 text-center">
        <h1 className="text-2xl font-semibold">Event Not Found</h1>
        <Link href="/events" className="key-btn mt-4 text-sm">
          Back to Events
        </Link>
      </div>
    );
  }

  const effectiveStatus = event.effectiveStatus || event.status;
  const seatsLeft = Math.max(0, event.capacity - event.registeredCount);
  const fillPercent = event.capacity > 0 ? Math.round((event.registeredCount / event.capacity) * 100) : 0;
  const isRegisteredActive =
    myRegistration && ['confirmed', 'pending'].includes(myRegistration.registrationStatus);
  const canRegister =
    ['published', 'registration_open'].includes(effectiveStatus) &&
    seatsLeft > 0 &&
    (!user || user.role === 'student') &&
    !isRegisteredActive;
  const bannerUrl = resolveBannerUrl(event.bannerImage);

  return (
    <div className="cobalt-container py-10 md:py-14">
      <Link
        href="/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-ink-2)] hover:text-[var(--color-accent)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Explore Events</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Event Column */}
        <div className="space-y-6 lg:col-span-8">
          <div className="cut-panel overflow-hidden">
            {bannerUrl ? (
              <div className="aspect-[16/9] w-full border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- dynamic user/API banner URLs */}
                <img src={bannerUrl} alt={event.title} className="h-full w-full object-cover" />
              </div>
            ) : null}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-medium text-[var(--color-accent)]">
                  {event.category} — {event.department}
                </span>
                <StatusBadge status={effectiveStatus} />
              </div>

              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{event.title}</h1>

              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[var(--color-ink-2)]">
                {event.description}
              </p>

              {event.objectives ? (
                <div className="mt-6 border-t border-[var(--color-rule)] pt-5">
                  <h2 className="text-lg font-semibold">Objectives</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">
                    {event.objectives}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Schedule */}
          {Array.isArray(event.schedule) && event.schedule.length > 0 ? (
            <div className="cut-panel p-6 sm:p-8">
              <h2 className="text-xl font-semibold">Event Schedule</h2>
              <div className="mt-4 divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
                {event.schedule.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:gap-6">
                    <span className="w-24 shrink-0 font-mono text-sm font-medium text-[var(--color-accent)]">
                      {item.time}
                    </span>
                    <span className="text-sm text-[var(--color-ink)]">{item.activity}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Sidebar Column */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="cut-panel p-6">
            <h2 className="text-lg font-semibold">Event Logistics</h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-muted)]" />
                <div>
                  <dt className="text-xs text-[var(--color-muted)]">Date</dt>
                  <dd className="font-medium text-[var(--color-ink)]">{formatDate(event.date)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-muted)]" />
                <div>
                  <dt className="text-xs text-[var(--color-muted)]">Time</dt>
                  <dd className="font-medium text-[var(--color-ink)]">
                    {event.startTime} – {event.endTime}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-muted)]" />
                <div>
                  <dt className="text-xs text-[var(--color-muted)]">Venue</dt>
                  <dd className="font-medium text-[var(--color-ink)]">{event.venue}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-muted)]" />
                <div>
                  <dt className="text-xs text-[var(--color-muted)]">Capacity</dt>
                  <dd className="font-mono text-sm font-medium text-[var(--color-ink)]">
                    {event.registeredCount} / {event.capacity} registered ({seatsLeft} left)
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-muted)]" />
                <div>
                  <dt className="text-xs text-[var(--color-muted)]">Eligibility</dt>
                  <dd className="text-[var(--color-ink)]">{event.eligibility}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-muted)]" />
                <div>
                  <dt className="text-xs text-[var(--color-muted)]">Organizer & Contact</dt>
                  <dd className="text-[var(--color-ink)]">
                    {event.organizerId?.fullName} ({event.contactInformation})
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-4 border-t border-[var(--color-rule)] pt-4 text-xs text-[var(--color-muted)]">
              Registration deadline: {formatDate(event.registrationDeadline)}
            </div>

            {/* Registration Action */}
            <div className="mt-5">
              {isRegisteredActive ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3.5 py-2.5 text-sm">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-success)]">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Status:</span>
                    </span>
                    <StatusBadge status={myRegistration.registrationStatus} />
                  </div>
                  {effectiveStatus !== 'completed' ? (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleCancel}
                      className="key-btn w-full text-sm text-[var(--color-danger)]"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>{submitting ? 'Cancelling...' : 'Cancel Registration'}</span>
                    </button>
                  ) : null}
                </div>
              ) : canRegister ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleRegister}
                  className="key-btn key-btn--primary w-full"
                >
                  {submitting
                    ? 'Submitting...'
                    : user
                      ? event.requiresApproval
                        ? 'Request Registration'
                        : 'Register Now'
                      : 'Sign In to Register'}
                </button>
              ) : user && user.role !== 'student' ? (
                <p className="text-center text-xs text-[var(--color-muted)]">
                  Signed in as {user.role}. Only student accounts register for events.
                </p>
              ) : (
                <button type="button" disabled className="key-btn w-full">
                  {seatsLeft === 0 ? 'Event Full' : 'Registration Unavailable'}
                </button>
              )}
            </div>
          </div>

          <CometDialPanel
            value={fillPercent}
            min={0}
            max={100}
            unit="%"
            label="Seat Fill Rate"
            caption={`${event.registeredCount} of ${event.capacity} seats claimed`}
            size={160}
            disabled
          />
        </aside>
      </div>
    </div>
  );
}
