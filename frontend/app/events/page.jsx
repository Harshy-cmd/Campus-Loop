'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '@/lib/api';
import { DEPARTMENTS, EVENT_CATEGORIES } from '@/lib/constants';
import EventCard from '@/components/events/EventCard';

function EventsContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';

  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCat);
  const [department, setDepartment] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('date_asc');
  const [page, setPage] = useState(1);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'all') params.set('category', category);
      if (department !== 'all') params.set('department', department);
      if (status !== 'all') params.set('status', status);
      params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '9');

      const res = await api.get(`/events?${params.toString()}`);
      setEvents(res.data?.data?.events || []);
      setMeta(res.data?.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setEvents([]);
      setError(err?.response?.data?.message || 'Unable to load events. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [search, category, department, status, sort, page]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) fetchEvents();
    });
    return () => {
      active = false;
    };
  }, [fetchEvents]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setDepartment('all');
    setStatus('all');
    setSort('date_asc');
    setPage(1);
  };

  return (
    <div className="cobalt-container py-10 md:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-rule)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Explore Campus Events</h1>
          <p className="mt-2 text-sm text-[var(--color-ink-2)]">
            Search workshops, hackathons, cultural nights, and seminars across departments.
          </p>
        </div>
        <div className="font-mono text-sm text-[var(--color-muted)]">
          {meta.total} event{meta.total === 1 ? '' : 's'} found
        </div>
      </div>

      {/* Filters */}
      <div className="cut-panel mt-6 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by title, venue, or keyword..."
              className="h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] pl-9 pr-3 text-sm text-[var(--color-ink)]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={e => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)]"
            >
              <option value="all">All Categories</option>
              {EVENT_CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={department}
              onChange={e => {
                setDepartment(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by department"
              className="h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)]"
            >
              <option value="all">All Departments</option>
              {DEPARTMENTS.filter(d => d !== 'All Departments').map(d => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={e => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort events"
              className="h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)]"
            >
              <option value="date_asc">Upcoming Date</option>
              <option value="popular">Most Popular</option>
              <option value="newest">Recently Added</option>
            </select>
          </div>

          <div className="flex items-center md:col-span-1">
            <button
              type="button"
              onClick={resetFilters}
              className="key-btn h-10 min-h-[40px] w-full px-3 text-sm"
              title="Reset filters"
              aria-label="Reset filters"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--color-rule)] pt-3 text-xs">
          <span className="inline-flex items-center gap-1 text-[var(--color-muted)]">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Status:</span>
          </span>
          {[
            { value: 'all', label: 'All' },
            { value: 'registration_open', label: 'Registration Open' },
            { value: 'published', label: 'Published' },
            { value: 'completed', label: 'Completed' }
          ].map(item => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setStatus(item.value);
                setPage(1);
              }}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                status === item.value
                  ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                  : 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} className="cut-panel h-72 animate-pulse bg-[var(--color-paper-2)]" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="cut-panel mt-8 p-12 text-center">
          <h2 className="text-xl font-semibold text-red-600 dark:text-red-400">Unable to load events</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">{error}</p>
          <button type="button" onClick={fetchEvents} className="key-btn mt-5 text-sm">
            Retry
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="cut-panel mt-8 p-12 text-center">
          <h2 className="text-xl font-semibold">No matching events</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Try clearing your search or selecting a different category.
          </p>
          <button type="button" onClick={resetFilters} className="key-btn mt-5 text-sm">
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map(ev => (
              <EventCard key={ev._id} event={ev} />
            ))}
          </div>

          {meta.totalPages > 1 ? (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="key-btn text-sm"
              >
                Previous
              </button>
              <span className="font-mono text-sm text-[var(--color-muted)]">
                Page {meta.page} of {meta.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
                className="key-btn text-sm"
              >
                Next
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export default function EventsPage() {
  return (
    <Suspense
      fallback={
        <div className="cobalt-container py-12 text-sm text-[var(--color-muted)]">
          Loading events...
        </div>
      }
    >
      <EventsContent />
    </Suspense>
  );
}
