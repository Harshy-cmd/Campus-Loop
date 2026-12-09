'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import { STUDENT_LINKS } from '@/app/dashboard/student/page';
import { useAuth } from '@/context/AuthContext';
import api, { getErrorMessage } from '@/lib/api';
import { DEPARTMENTS, YEARS_OF_STUDY } from '@/lib/constants';

export default function StudentProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    USN: user?.USN || '',
    department: user?.department || 'Computer Science',
    year: user?.year || '2nd Year'
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/users/profile', form);
      setUser(res.data?.data?.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute roles={['student']}>
      <DashboardNav
        title="Student Profile"
        subtitle="Keep your university details accurate for event eligibility and attendance."
        links={STUDENT_LINKS}
      />

      <div className="cobalt-container py-8">
        <div className="cut-panel max-w-xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">College Email</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3 text-sm text-[var(--color-muted)]"
              />
            </div>

            <div>
              <label htmlFor="fullName" className="block text-sm font-medium">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={form.fullName}
                onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="usn" className="block text-sm font-medium">
                  Student USN
                </label>
                <input
                  id="usn"
                  type="text"
                  required
                  value={form.USN}
                  onChange={e => setForm(p => ({ ...p, USN: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 font-mono text-sm"
                />
              </div>

              <div>
                <label htmlFor="year" className="block text-sm font-medium">
                  Year of Study
                </label>
                <select
                  id="year"
                  value={form.year}
                  onChange={e => setForm(p => ({ ...p, year: e.target.value }))}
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

            <div>
              <label htmlFor="dept" className="block text-sm font-medium">
                Department
              </label>
              <select
                id="dept"
                value={form.department}
                onChange={e => setForm(p => ({ ...p, department: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              >
                {DEPARTMENTS.filter(d => d !== 'All Departments').map(d => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" disabled={saving} className="key-btn key-btn--primary text-sm">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}
