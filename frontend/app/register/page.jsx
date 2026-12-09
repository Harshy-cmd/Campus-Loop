'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { UserPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/lib/api';
import { DEPARTMENTS, YEARS_OF_STUDY } from '@/lib/constants';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    USN: '',
    department: 'Computer Science',
    year: '2nd Year',
    password: '',
    confirmPassword: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      toast.success('Student account created!');
      router.push('/dashboard/student');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cobalt-container py-12 md:py-16">
      <div className="mx-auto max-w-lg">
        <div className="cut-panel p-6 sm:p-8">
          <h1 className="text-2xl font-semibold sm:text-3xl">Student Registration</h1>
          <p className="mt-2 text-sm text-[var(--color-ink-2)]">
            Create your CampusLoop student profile to register for campus events and track
            attendance.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={form.fullName}
                onChange={e => update('fullName', e.target.value)}
                placeholder="Rohan Sharma"
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="email" className="block text-sm font-medium">
                  College Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                  placeholder="rohan@campusloop.edu"
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="usn" className="block text-sm font-medium">
                  Student USN / ID
                </label>
                <input
                  id="usn"
                  type="text"
                  required
                  value={form.USN}
                  onChange={e => update('USN', e.target.value)}
                  placeholder="1CL23CS045"
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 font-mono text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="department" className="block text-sm font-medium">
                  Department
                </label>
                <select
                  id="department"
                  value={form.department}
                  onChange={e => update('department', e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
                >
                  {DEPARTMENTS.filter(d => d !== 'All Departments').map(d => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="year" className="block text-sm font-medium">
                  Year of Study
                </label>
                <select
                  id="year"
                  value={form.year}
                  onChange={e => update('year', e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
                >
                  {YEARS_OF_STUDY.map(y => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="block text-sm font-medium">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={e => update('confirmPassword', e.target.value)}
                  placeholder="Repeat password"
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="key-btn key-btn--primary w-full"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Creating Account...' : 'Create Student Account'}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[var(--color-ink-2)]">
            Already registered?{' '}
            <Link href="/login" className="font-medium text-[var(--color-accent)] hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
