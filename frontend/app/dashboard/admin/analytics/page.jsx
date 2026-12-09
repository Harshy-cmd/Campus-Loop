'use client';

import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import CometDialPanel from '@/components/common/CometDialPanel';
import { ADMIN_LINKS } from '@/app/dashboard/admin/page';
import api from '@/lib/api';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState({
    stats: { totalEvents: 0, publishedEvents: 0, totalUsers: 0, totalRegistrations: 0 },
    categoryDistribution: [],
    monthlyEvents: [],
    userGrowth: []
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/analytics/admin');
        if (active && res.data?.data) setData(res.data.data);
      } catch {
        // handled
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const publishRatio =
    data.stats.totalEvents > 0
      ? Math.round((data.stats.publishedEvents / data.stats.totalEvents) * 100)
      : 0;

  return (
    <ProtectedRoute roles={['admin']}>
      <DashboardNav
        title="Platform Analytics"
        subtitle="Live database metrics across users, events, and registrations."
        links={ADMIN_LINKS}
      />

      <div className="cobalt-container py-8 space-y-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <CometDialPanel
              value={publishRatio}
              min={0}
              max={100}
              unit="%"
              label="Active Publication Ratio"
              caption={`${data.stats.publishedEvents} active of ${data.stats.totalEvents} total events`}
              size={170}
              disabled
            />
          </div>

          <div className="cut-panel p-6 lg:col-span-8">
            <h2 className="text-lg font-semibold">Monthly Event Creation</h2>
            {data.monthlyEvents.length === 0 ? (
              <p className="mt-6 text-sm text-[var(--color-muted)]">No monthly event data yet.</p>
            ) : (
              <div className="mt-4 h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.monthlyEvents}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-rule)" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--color-muted)' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--color-muted)' }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="var(--color-accent)"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="cut-panel p-6">
            <h2 className="text-lg font-semibold">Category Distribution</h2>
            {data.categoryDistribution.length === 0 ? (
              <p className="mt-6 text-sm text-[var(--color-muted)]">No category data available.</p>
            ) : (
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categoryDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-rule)" />
                    <XAxis dataKey="category" tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--color-muted)' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="cut-panel p-6">
            <h2 className="text-lg font-semibold">User Growth</h2>
            {data.userGrowth.length === 0 ? (
              <p className="mt-6 text-sm text-[var(--color-muted)]">No user growth data available.</p>
            ) : (
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.userGrowth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-rule)" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--color-muted)' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--color-muted)' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="var(--color-accent-2)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
