'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Compass, LayoutDashboard, Search, X } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { getDashboardPath } from '@/lib/constants';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [events, setEvents] = useState([]);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    const onKeyDown = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('campusloop:open-command-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('campusloop:open-command-palette', onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (!open || events.length > 0) return;
    api
      .get('/events', { params: { limit: 12 } })
      .then(res => setEvents(res.data?.data?.events || []))
      .catch(() => {});
  }, [open, events.length]);

  const quickLinks = useMemo(() => {
    const base = [
      { label: 'Explore Campus Events', href: '/events', icon: Compass },
      { label: 'About CampusLoop', href: '/about', icon: Calendar }
    ];
    if (user) {
      base.unshift({
        label: 'Go to Dashboard',
        href: getDashboardPath(user.role),
        icon: LayoutDashboard
      });
    } else {
      base.push({ label: 'Sign In to Portal', href: '/login', icon: LayoutDashboard });
    }
    return base;
  }, [user]);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events.slice(0, 5);
    return events
      .filter(
        ev =>
          ev.title?.toLowerCase().includes(q) ||
          ev.category?.toLowerCase().includes(q) ||
          ev.venue?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [events, query]);

  const navigate = href => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-20 backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="chamfer-card w-full max-w-xl border border-[var(--color-rule)] bg-[var(--color-key-face)] shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--color-rule)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--color-muted)]" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search events, venues, or jump to a portal..."
            className="w-full bg-transparent text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded p-1 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
            Quick Navigation
          </div>
          {quickLinks.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => navigate(item.href)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[var(--color-ink)] hover:bg-[var(--color-accent-wash)] hover:text-[var(--color-accent)] transition-colors"
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {filteredEvents.length > 0 ? (
            <>
              <div className="mt-2 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
                Campus Events
              </div>
              {filteredEvents.map(ev => (
                <button
                  key={ev._id}
                  type="button"
                  onClick={() => navigate(`/events/${ev._id}`)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-[var(--color-accent-wash)] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[var(--color-ink)]">
                      {ev.title}
                    </div>
                    <div className="truncate text-xs text-[var(--color-muted)]">
                      {ev.category} · {ev.venue}
                    </div>
                  </div>
                  <span className="shrink-0 font-[family-name:var(--font-outlier)] text-xs text-[var(--color-accent)]">
                    View →
                  </span>
                </button>
              ))}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
