'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Download, Send, Check, X, Search } from 'lucide-react';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import DashboardNav from '@/components/layout/DashboardNav';
import StatusBadge from '@/components/common/StatusBadge';
import RadialGauge from '@/components/common/RadialGauge';
import { ORGANIZER_LINKS } from '@/app/dashboard/organizer/page';
import api, { getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/constants';

export default function EventParticipantsPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [sendingAnn, setSendingAnn] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await api.get(`/registrations/event/${id}?${params.toString()}`);
      setEvent(res.data?.data?.event || null);
      setParticipants(res.data?.data?.registrations || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load participants'));
    } finally {
      setLoading(false);
    }
  }, [id, statusFilter, search]);

  useEffect(() => {
    Promise.resolve().then(() => {
      load();
    });
  }, [load]);

  const handleRegistrationStatus = async (regId, registrationStatus) => {
    try {
      await api.patch(`/registrations/${regId}/status`, { registrationStatus });
      toast.success(`Registration ${registrationStatus}`);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Action failed'));
    }
  };

  const handleAttendance = async (regId, attendanceStatus) => {
    try {
      await api.patch(`/attendance/${regId}`, { attendanceStatus });
      toast.success(`Marked ${attendanceStatus}`);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Attendance update failed'));
    }
  };

  const exportCsv = () => {
    const headers = ['Name', 'USN', 'Email', 'Department', 'Year', 'Registration Status', 'Attendance'];
    const rows = participants.map(p => [
      p.studentId?.fullName || '',
      p.studentId?.USN || '',
      p.studentId?.email || '',
      p.studentId?.department || '',
      p.studentId?.year || '',
      p.registrationStatus,
      p.attendanceStatus
    ]);
    const csv = [headers, ...rows]
      .map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(event?.title || 'participants').replace(/[^a-z0-9]/gi, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sendAnnouncement = async e => {
    e.preventDefault();
    setSendingAnn(true);
    try {
      const res = await api.post(`/notifications/announce/${id}`, {
        title: annTitle,
        message: annMessage
      });
      toast.success(res.data?.message || 'Announcement sent');
      setAnnTitle('');
      setAnnMessage('');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send announcement'));
    } finally {
      setSendingAnn(false);
    }
  };

  const confirmed = participants.filter(p => p.registrationStatus === 'confirmed');
  const presentCount = confirmed.filter(p => p.attendanceStatus === 'present').length;
  const attendanceRate = confirmed.length > 0 ? Math.round((presentCount / confirmed.length) * 100) : 0;

  return (
    <ProtectedRoute roles={['organizer', 'admin']}>
      <DashboardNav
        eyebrow="Attendance"
        title={event ? event.title : 'Participants Check-In'}
        subtitle={event ? `${formatDate(event.date)} · ${event.venue}` : ''}
        links={ORGANIZER_LINKS}
      />

      <div className="cobalt-container py-8 space-y-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="cut-panel p-6 lg:col-span-4 flex items-center justify-between gap-4">
            <div>
              <div className="eyebrow-label">Attendance</div>
              <div className="mt-1 text-lg font-semibold text-[var(--color-ink)]">
                {event?.title || 'Event Check-In'}
              </div>
              <div className="mt-1 font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)] tabular-nums">
                {presentCount} of {confirmed.length} confirmed
              </div>
            </div>
            <RadialGauge value={attendanceRate} size={108} strokeWidth={10} />
          </div>

          <form onSubmit={sendAnnouncement} className="cut-panel p-6 space-y-3 lg:col-span-8">
            <h2 className="text-lg font-semibold">Send Event Announcement</h2>
            <p className="text-xs text-[var(--color-muted)]">
              Delivers an in-app notification to all confirmed and pending registrants.
            </p>
            <input
              type="text"
              required
              value={annTitle}
              onChange={e => setAnnTitle(e.target.value)}
              placeholder="Announcement title (e.g., Lab Room Updated)"
              className="h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
            />
            <textarea
              required
              rows={2}
              value={annMessage}
              onChange={e => setAnnMessage(e.target.value)}
              placeholder="Write your message to participants..."
              className="w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] p-3 text-sm"
            />
            <button type="submit" disabled={sendingAnn} className="key-btn key-btn--primary text-sm">
              <Send className="h-4 w-4" />
              <span>{sendingAnn ? 'Sending...' : 'Broadcast Announcement'}</span>
            </button>
          </form>
        </div>

        {/* Filter Bar */}
        <div className="cut-panel flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, USN, email, or department..."
                className="h-9 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] pl-9 pr-3 text-sm"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="h-9 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <button type="button" onClick={exportCsv} className="key-btn min-h-[36px] text-xs">
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Mobile Check-In Cards */}
        <div className="space-y-3 md:hidden">
          {loading ? (
            <div className="cut-panel p-6 text-sm text-[var(--color-muted)]">Loading participants...</div>
          ) : participants.length === 0 ? (
            <div className="cut-panel p-6 text-center text-sm text-[var(--color-muted)]">
              No participants match this filter.
            </div>
          ) : (
            participants.map(p => (
              <div key={p._id} className="cut-panel flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="truncate font-semibold text-sm text-[var(--color-ink)]">
                    {p.studentId?.fullName}
                  </div>
                  <div className="mt-0.5 font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)] tabular-nums">
                    {p.studentId?.USN} · {p.studentId?.department}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {p.registrationStatus === 'confirmed' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAttendance(p._id, 'present')}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          p.attendanceStatus === 'present'
                            ? 'bg-[#047857] text-white dark:bg-[#34D399] dark:text-[#022C22]'
                            : 'border border-[var(--color-rule)] bg-[var(--color-key-face)] text-[var(--color-ink-2)]'
                        }`}
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAttendance(p._id, 'absent')}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          p.attendanceStatus === 'absent'
                            ? 'bg-[#FFE4E6] text-[#BE123C] dark:bg-[#881337] dark:text-[#FECDD3]'
                            : 'border border-[var(--color-rule)] bg-[var(--color-key-face)] text-[var(--color-ink-2)]'
                        }`}
                      >
                        Absent
                      </button>
                    </>
                  ) : (
                    <StatusBadge status={p.registrationStatus} />
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Participant Table */}
        <div className="cut-panel hidden overflow-x-auto md:block">
          {loading ? (
            <div className="p-8 text-sm text-[var(--color-muted)]">Loading participants...</div>
          ) : participants.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--color-muted)]">
              No participants match this filter.
            </div>
          ) : (
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] text-xs font-medium text-[var(--color-muted)]">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">USN</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Reg Status</th>
                  <th className="px-5 py-3.5">Attendance</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {participants.map(p => (
                  <tr key={p._id}>
                    <td className="px-5 py-4">
                      <div className="font-medium text-[var(--color-ink)]">{p.studentId?.fullName}</div>
                      <div className="text-xs text-[var(--color-muted)]">{p.studentId?.email}</div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">{p.studentId?.USN}</td>
                    <td className="px-5 py-4 text-[var(--color-ink-2)]">{p.studentId?.department}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={p.registrationStatus} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={p.attendanceStatus} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {p.registrationStatus === 'pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRegistrationStatus(p._id, 'confirmed')}
                              className="key-btn min-h-[30px] px-2.5 text-xs text-[var(--color-success)]"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRegistrationStatus(p._id, 'rejected')}
                              className="key-btn min-h-[30px] px-2.5 text-xs text-[var(--color-danger)]"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        ) : null}

                        {p.registrationStatus === 'confirmed' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleAttendance(p._id, 'present')}
                              className={`key-btn min-h-[30px] px-2.5 text-xs ${
                                p.attendanceStatus === 'present' ? 'key-btn--primary' : ''
                              }`}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAttendance(p._id, 'absent')}
                              className="key-btn min-h-[30px] px-2.5 text-xs text-[var(--color-danger)]"
                            >
                              Absent
                            </button>
                          </>
                        ) : null}
                      </div>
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
