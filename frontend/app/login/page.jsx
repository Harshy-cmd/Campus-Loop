'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { LogIn } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/lib/api';
import { getDashboardPath } from '@/lib/constants';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.fullName}`);
      router.push(getDashboardPath(user.role));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="cobalt-container py-12 md:py-20">
      <div className="mx-auto max-w-md">
        <div className="cut-panel p-6 sm:p-8">
          <h1 className="text-2xl font-semibold sm:text-3xl">Sign in to CampusLoop</h1>
          <p className="mt-2 text-sm text-[var(--color-ink-2)]">
            Access your student registrations, organizer console, or admin dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[var(--color-ink)]">
                College Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@campusloop.edu"
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[var(--color-ink)]">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="key-btn key-btn--primary w-full"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[var(--color-ink-2)]">
            New student?{' '}
            <Link href="/register" className="font-medium text-[var(--color-accent)] hover:underline">
              Create a student account
            </Link>
          </p>

          {/* Development Seed Accounts */}
          <div className="mt-6 border-t border-[var(--color-rule)] pt-5">
            <div className="text-xs font-medium text-[var(--color-muted)]">
              Development Demo Accounts (Seed Data)
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('student@campusloop.edu', 'Student@1234')}
                className="key-btn min-h-[34px] px-2 text-xs"
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => fillDemo('organizer@campusloop.edu', 'Organizer@1234')}
                className="key-btn min-h-[34px] px-2 text-xs"
              >
                Organizer
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@campusloop.edu', 'Admin@1234')}
                className="key-btn min-h-[34px] px-2 text-xs"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
