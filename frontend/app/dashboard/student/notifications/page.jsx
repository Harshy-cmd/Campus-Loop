'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { CheckCheck, Bell } from 'lucide-react';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import { STUDENT_LINKS } from '@/app/dashboard/student/page';
import { useAuth } from '@/context/AuthContext';
import api, { getErrorMessage } from '@/lib/api';
import { formatDate, getDashboardPath } from '@/lib/constants';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data?.data?.notifications || []);
      setUnreadCount(res.data?.data?.unreadCount || 0);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load notifications'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      load();
    });
  }, [load]);

  const markRead = async id => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not mark as read'));
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      toast.success('All notifications marked as read');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not mark all as read'));
    }
  };

  const navLinks =
    user?.role === 'student'
      ? STUDENT_LINKS
      : [{ href: getDashboardPath(user?.role), label: 'Back to Dashboard' }];

  return (
    <ProtectedRoute roles={['student', 'organizer', 'admin']}>
      <DashboardNav
        title="Notification Center"
        subtitle={`${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`}
        links={navLinks}
      />

      <div className="cobalt-container py-8">
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={markAllRead}
            className="key-btn text-sm"
          >
            <CheckCheck className="h-4 w-4" />
            <span>Mark All as Read</span>
          </button>
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="cut-panel p-8 text-sm text-[var(--color-muted)]">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="cut-panel p-10 text-center">
              <Bell className="mx-auto h-6 w-6 text-[var(--color-muted)]" />
              <p className="mt-3 text-sm text-[var(--color-muted)]">
                You&apos;re all caught up. No notifications right now.
              </p>
            </div>
          ) : (
            notifications.map(n => (
              <div
                key={n._id}
                className={`cut-panel flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center ${
                  n.isRead ? '' : 'border-[var(--color-accent)]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-[var(--color-ink)]">{n.title}</h3>
                    {!n.isRead ? (
                      <span className="rounded bg-[var(--color-accent-wash)] px-2 py-0.5 text-xs font-medium text-[var(--color-accent)]">
                        Unread
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-[var(--color-ink-2)]">{n.message}</p>
                  <div className="mt-2 font-mono text-xs text-[var(--color-muted)]">
                    {formatDate(n.createdAt)}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {n.relatedEventId?._id ? (
                    <Link
                      href={`/events/${n.relatedEventId._id}`}
                      className="key-btn min-h-[34px] px-3 text-xs"
                    >
                      View Event
                    </Link>
                  ) : null}
                  {!n.isRead ? (
                    <button
                      type="button"
                      onClick={() => markRead(n._id)}
                      className="key-btn min-h-[34px] px-3 text-xs"
                    >
                      Mark Read
                    </button>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
