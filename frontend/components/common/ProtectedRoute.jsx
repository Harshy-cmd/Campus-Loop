'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getDashboardPath } from '@/lib/constants';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (roles && roles.length > 0 && !roles.includes(user.role)) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, loading, roles, router]);

  if (loading) {
    return (
      <div className="cobalt-container py-20">
        <div className="cut-panel p-8 text-center text-sm text-[var(--color-muted)]">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!user || (roles && roles.length > 0 && !roles.includes(user.role))) {
    return null;
  }

  return children;
}
