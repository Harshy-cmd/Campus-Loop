'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import { ORGANIZER_LINKS } from '@/app/dashboard/organizer/page';
import { useAuth } from '@/context/AuthContext';
import api, { getErrorMessage } from '@/lib/api';
import { DEPARTMENTS } from '@/lib/constants';

export default function OrganizerProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    department: user?.department || 'Computer Science',
    year: user?.year || 'Faculty Advisor'
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/users/profile', form);
      setUser(res.data?.data?.user);
      toast.success('Organizer profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Update failed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute roles={['organizer', 'admin']}>
      <DashboardNav
        title="Organizer Profile"
        subtitle="Manage your organizer display name and department."
        links={ORGANIZER_LINKS}
      />
      <div className="cobalt-container py-8">
        <div className="cut-panel max-w-xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Email</label>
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
            <div>
              <label htmlFor="department" className="block text-sm font-medium">
                Department
              </label>
              <select
                id="department"
                value={form.department}
                onChange={e => setForm(p => ({ ...p, department: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              >
                {DEPARTMENTS.map(d => (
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
