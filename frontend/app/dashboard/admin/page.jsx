'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BarChart3, ShieldCheck, Users } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import api, { getErrorMessage } from '@/lib/api';
import toast from 'react-hot-toast';

export const ADMIN_LINKS = [
  { href: '/dashboard/admin', label: 'Overview' },
  { href: '/dashboard/admin/users', label: 'Users & Organizers' },
  { href: '/dashboard/admin/events', label: 'Event Moderation' },
  { href: '/dashboard/admin/analytics', label: 'Platform Analytics' }
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalOrganizers: 0,
    totalEvents: 0,
    publishedEvents: 0,
    upcomingEvents: 0,
    completedEvents: 0,
    totalRegistrations: 0
  });
  const [categoryDistribution, setCategoryDistribution] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/analytics/admin');
        if (!active) return;
        if (res.data?.data?.stats) setStats(res.data.data.stats);
        setCategoryDistribution(res.data?.data?.categoryDistribution || []);
      } catch (err) {
        if (active) toast.error(getErrorMessage(err, 'Failed to load platform overview'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: 'Total Users', val: stats.totalUsers, color: 'text-[var(--color-ink)]' },
    { label: 'Students', val: stats.totalStudents, color: 'text-[#0048AA] dark:text-[#86A9FF]' },
    { label: 'Organizers', val: stats.totalOrganizers, color: 'text-[#0E7490] dark:text-[#22D3EE]' },
    { label: 'Total Events', val: stats.totalEvents, color: 'text-[var(--color-ink)]' },
    { label: 'Published', val: stats.publishedEvents, color: 'text-[#047857] dark:text-[#34D399]' },
    { label: 'Upcoming', val: stats.upcomingEvents, color: 'text-[var(--color-ink)]' },
    { label: 'Completed', val: stats.completedEvents, color: 'text-[var(--color-ink)]' },
    { label: 'Registrations', val: stats.totalRegistrations, color: 'text-[#0048AA] dark:text-[#86A9FF]' }
  ];

  return (
    <ProtectedRoute roles={['admin']}>
      <DashboardNav
        eyebrow="Campus Governance"
        title="Platform Overview"
        subtitle="Platform-wide oversight, account provisioning, and event moderation."
      />

      <div className="cobalt-container py-8 space-y-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {cards.map(c => (
            <div key={c.label} className="cut-panel p-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
                {c.label}
              </div>
              <div className={`mt-2.5 font-[family-name:var(--font-outlier)] text-3xl font-semibold tabular-nums ${c.color}`}>
                {loading ? '—' : c.val}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Link
            href="/dashboard/admin/users"
            className="cut-panel p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2F71EA]"
          >
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] dark:bg-[#162447] text-[#0048AA] dark:text-[#86A9FF]">
              <Users className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">Manage Users &amp; Organizers</h2>
            <p className="mt-1.5 text-sm text-[var(--color-ink-2)]">
              Provision verified organizer accounts and activate or deactivate user access.
            </p>
          </Link>

          <Link
            href="/dashboard/admin/events"
            className="cut-panel p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2F71EA]"
          >
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF3C7] dark:bg-[#78350F] text-[#B45309] dark:text-[#FBBF24]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">Moderate Events</h2>
            <p className="mt-1.5 text-sm text-[var(--color-ink-2)]">
              Feature flagship campus events, review listings, or reject proposals.
            </p>
          </Link>

          <Link
            href="/dashboard/admin/analytics"
            className="cut-panel p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2F71EA]"
          >
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#D1FAE5] dark:bg-[#064E3B] text-[#047857] dark:text-[#34D399]">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">Platform Analytics</h2>
            <p className="mt-1.5 text-sm text-[var(--color-ink-2)]">
              Inspect 6-month event creation, user growth, and category distribution.
            </p>
          </Link>
        </div>

        {categoryDistribution.length > 0 ? (
          <div className="cut-panel p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="eyebrow-label">Catalog Distribution</div>
                <h2 className="mt-1 text-xl font-semibold">
                  Events by Category ({categoryDistribution.length} Categories)
                </h2>
              </div>
              <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)] tabular-nums">
                {categoryDistribution.length} active categories
              </span>
            </div>

            <div className="mt-5 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryDistribution}>
                  <defs>
                    <linearGradient id="adminCobaltBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06B6D4" />
                      <stop offset="100%" stopColor="#0048AA" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-rule)" vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--color-key-face)',
                      border: '1px solid var(--color-rule)',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="count" fill="url(#adminCobaltBar)" radius={[6, 6, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : null}
      </div>
    </ProtectedRoute>
  );
}
