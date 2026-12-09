import Link from 'next/link';
import { Calendar, MapPin, Users } from 'lucide-react';
import StatusBadge from '@/components/common/StatusBadge';
import { formatDate } from '@/lib/constants';

export default function EventCard({ event }) {
  const status = event.effectiveStatus || event.status;
  const capacity = event.capacity || 0;
  const registered = event.registeredCount || 0;
  const seatsLeft = Math.max(0, capacity - registered);
  const fillPct = capacity > 0 ? Math.min(100, Math.round((registered / capacity) * 100)) : 0;
  const availPct = capacity > 0 ? Math.max(0, Math.round((seatsLeft / capacity) * 100)) : 0;
  const isCompletedOrClosed = status === 'completed' || status === 'registration_closed' || status === 'cancelled';

  return (
    <article
      className={`chamfer-card reveal-card flex flex-col justify-between border bg-[var(--color-key-face)] p-6 transition-all duration-200 hover:-translate-y-1 ${
        event.isFeatured
          ? 'border-[#0048AA]/50 dark:border-[#86A9FF]/40 shadow-[0_4px_20px_-4px_rgba(11,95,216,0.12)]'
          : 'border-[var(--color-rule)] shadow-[var(--shadow-card)] hover:border-[#2F71EA]'
      } ${isCompletedOrClosed ? 'opacity-90' : ''}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {event.isFeatured ? (
              <span className="rounded bg-[#0048AA] dark:bg-[#0B5FD8] px-1.5 py-0.5 font-[family-name:var(--font-outlier)] text-[10px] font-semibold uppercase tracking-wider text-white">
                Featured
              </span>
            ) : null}
            <span className="truncate font-[family-name:var(--font-body)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
              {event.category}
            </span>
          </div>
          <StatusBadge status={status} />
        </div>

        <h3 className="mt-3 text-lg font-semibold leading-snug text-[var(--color-ink)]">
          <Link href={`/events/${event._id}`} className="hover:text-[var(--color-accent)] transition-colors">
            {event.title}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--color-ink-2)]">
          {event.description}
        </p>

        <dl className="mt-4 space-y-1.5 text-xs text-[var(--color-ink-2)]">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
            <span className="font-[family-name:var(--font-outlier)] tabular-nums">
              {formatDate(event.date)} · {event.startTime}–{event.endTime}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
            <span className="truncate">{event.organizerId?.fullName || event.department}</span>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-[var(--color-rule)] pt-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-outlier)] text-[11px] tabular-nums">
            <span className="text-[var(--color-ink-2)] truncate">
              {isCompletedOrClosed
                ? `${registered} registered · Event ended`
                : `${seatsLeft}/${capacity} seats left`}
            </span>
            <span className="text-[var(--color-muted)]">
              {isCompletedOrClosed ? 'Closed' : `${availPct}%`}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-paper-3)]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isCompletedOrClosed
                  ? 'bg-[#64748B]'
                  : 'bg-gradient-to-r from-[#0048AA] to-[#06B6D4] dark:from-[#0B5FD8] dark:to-[#22D3EE]'
              }`}
              style={{ width: `${isCompletedOrClosed ? 100 : fillPct}%` }}
            />
          </div>
        </div>

        <Link
          href={`/events/${event._id}`}
          className={
            isCompletedOrClosed
              ? 'key-btn min-h-[34px] px-3 text-xs shrink-0'
              : 'key-btn key-btn--primary min-h-[34px] px-3.5 text-xs shrink-0'
          }
        >
          {isCompletedOrClosed ? 'Summary' : 'View Details'}
        </Link>
      </div>
    </article>
  );
}
