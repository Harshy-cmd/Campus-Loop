'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { UserPlus, Search } from 'lucide-react';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import StatusBadge from '@/components/common/StatusBadge';
import { ADMIN_LINKS } from '@/app/dashboard/admin/page';
import api, { getErrorMessage } from '@/lib/api';
import { DEPARTMENTS } from '@/lib/constants';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [newOrg, setNewOrg] = useState({
    fullName: '',
    email: '',
    password: '',
    department: 'Computer Science',
    role: 'organizer'
  });
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter) params.set('role', roleFilter);
      if (search.trim()) params.set('search', search.trim());
      params.set('limit', '50');
      const res = await api.get(`/users?${params.toString()}`);
      setUsers(res.data?.data?.users || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load users'));
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    Promise.resolve().then(() => {
      load();
    });
  }, [load]);

  const toggleStatus = async (userId, currentStatus) => {
    const next = currentStatus === 'active' ? 'deactivated' : 'active';
    try {
      await api.patch(`/users/${userId}/status`, { accountStatus: next });
      toast.success(`User ${next}`);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update user status'));
    }
  };

  const handleCreateOrganizer = async e => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/users/organizers', newOrg);
      toast.success(`${newOrg.role} account created`);
      setNewOrg({
        fullName: '',
        email: '',
        password: '',
        department: 'Computer Science',
        role: 'organizer'
      });
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create account'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <ProtectedRoute roles={['admin']}>
      <DashboardNav
        title="User & Organizer Management"
        subtitle="Provision organizer accounts and manage student/organizer access."
        links={ADMIN_LINKS}
      />

      <div className="cobalt-container py-8 space-y-8">
        {/* Provision Organizer Form */}
        <form onSubmit={handleCreateOrganizer} className="cut-panel p-6">
          <h2 className="text-lg font-semibold">Provision Organizer or Admin Account</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={newOrg.fullName}
              onChange={e => setNewOrg(p => ({ ...p, fullName: e.target.value }))}
              className="h-10 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email address"
              value={newOrg.email}
              onChange={e => setNewOrg(p => ({ ...p, email: e.target.value }))}
              className="h-10 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Temporary Password (8+ chars)"
              value={newOrg.password}
              onChange={e => setNewOrg(p => ({ ...p, password: e.target.value }))}
              className="h-10 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
            />
            <select
              value={newOrg.department}
              onChange={e => setNewOrg(p => ({ ...p, department: e.target.value }))}
              className="h-10 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
            >
              {DEPARTMENTS.map(d => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <button type="submit" disabled={creating} className="key-btn key-btn--primary text-sm">
              <UserPlus className="h-4 w-4" />
              <span>{creating ? 'Creating...' : 'Create Organizer'}</span>
            </button>
          </div>
        </form>

        {/* Filter */}
        <div className="cut-panel flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search name, email, USN, department..."
              className="h-9 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] pl-9 pr-3 text-sm"
            />
          </div>
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="h-9 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
          >
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="organizer">Organizers</option>
            <option value="admin">Administrators</option>
          </select>
        </div>

        {/* Users Table */}
        <div className="cut-panel overflow-x-auto">
          {loading ? (
            <div className="p-8 text-sm text-[var(--color-muted)]">Loading users...</div>
          ) : (
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] text-xs font-medium text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">USN</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {users.map(u => (
                  <tr key={u._id}>
                    <td className="px-5 py-4">
                      <div className="font-medium">{u.fullName}</div>
                      <div className="text-xs text-[var(--color-muted)]">{u.email}</div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">{u.USN || '—'}</td>
                    <td className="px-5 py-4 text-[var(--color-ink-2)]">{u.department}</td>
                    <td className="px-5 py-4 capitalize font-medium">{u.role}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={u.accountStatus} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(u._id, u.accountStatus)}
                        className="key-btn min-h-[32px] px-3 text-xs"
                      >
                        {u.accountStatus === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
