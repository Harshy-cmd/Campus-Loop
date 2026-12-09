'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Plus, Trash2, Upload } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { DEPARTMENTS, EVENT_CATEGORIES } from '@/lib/constants';
import CometDialPanel from '@/components/common/CometDialPanel';

function toDateInput(val) {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function EventForm({ initialEvent = null, mode = 'create' }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    title: initialEvent?.title || '',
    description: initialEvent?.description || '',
    objectives: initialEvent?.objectives || '',
    category: initialEvent?.category || 'Workshops',
    bannerImage: initialEvent?.bannerImage || '',
    date: toDateInput(initialEvent?.date),
    startTime: initialEvent?.startTime || '10:00',
    endTime: initialEvent?.endTime || '13:00',
    venue: initialEvent?.venue || '',
    department: initialEvent?.department || 'Computer Science',
    registrationStart: toDateInput(initialEvent?.registrationStart) || toDateInput(new Date()),
    registrationDeadline: toDateInput(initialEvent?.registrationDeadline),
    capacity: initialEvent?.capacity || 60,
    eligibility: initialEvent?.eligibility || 'Open to all students',
    contactInformation: initialEvent?.contactInformation || '',
    status: initialEvent?.status || 'registration_open',
    requiresApproval: initialEvent?.requiresApproval || false,
    schedule: initialEvent?.schedule?.length ? initialEvent.schedule : [{ time: '10:00', activity: 'Opening Session' }]
  });

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleBannerUpload = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploading(true);
    try {
      const res = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      update('bannerImage', res.data.data.url);
      toast.success('Banner uploaded');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Banner upload failed'));
    } finally {
      setUploading(false);
    }
  };

  const addScheduleRow = () => {
    update('schedule', [...form.schedule, { time: '', activity: '' }]);
  };

  const updateScheduleRow = (idx, field, val) => {
    const next = form.schedule.map((row, i) => (i === idx ? { ...row, [field]: val } : row));
    update('schedule', next);
  };

  const removeScheduleRow = idx => {
    update(
      'schedule',
      form.schedule.filter((_, i) => i !== idx)
    );
  };

  const handleSubmit = async (e, overrideStatus = null) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        capacity: Number(form.capacity),
        status: overrideStatus || form.status,
        schedule: form.schedule.filter(s => s.time.trim() && s.activity.trim())
      };

      if (mode === 'edit' && initialEvent?._id) {
        await api.put(`/events/${initialEvent._id}`, payload);
        toast.success('Event updated successfully');
      } else {
        await api.post('/events', payload);
        toast.success('Event created successfully');
      }
      router.push('/dashboard/organizer');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save event'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <div className="cut-panel p-6 space-y-4">
          <h2 className="text-xl font-semibold">Core Details</h2>

          <div>
            <label htmlFor="title" className="block text-sm font-medium">
              Event Title
            </label>
            <input
              id="title"
              type="text"
              required
              value={form.title}
              onChange={e => update('title', e.target.value)}
              placeholder="e.g., Campus Systems Design Workshop"
              className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="block text-sm font-medium">
                Category
              </label>
              <select
                id="category"
                value={form.category}
                onChange={e => update('category', e.target.value)}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              >
                {EVENT_CATEGORIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="department" className="block text-sm font-medium">
                Hosting Department
              </label>
              <select
                id="department"
                value={form.department}
                onChange={e => update('department', e.target.value)}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              >
                {DEPARTMENTS.map(d => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium">
              Description
            </label>
            <textarea
              id="description"
              required
              rows={4}
              value={form.description}
              onChange={e => update('description', e.target.value)}
              placeholder="Describe the event format, topics, and what participants should bring..."
              className="mt-1.5 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] p-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="objectives" className="block text-sm font-medium">
              Objectives (optional)
            </label>
            <textarea
              id="objectives"
              rows={2}
              value={form.objectives}
              onChange={e => update('objectives', e.target.value)}
              className="mt-1.5 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] p-3 text-sm"
            />
          </div>
        </div>

        <div className="cut-panel p-6 space-y-4">
          <h2 className="text-xl font-semibold">Date, Venue & Registration Window</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="date" className="block text-sm font-medium">
                Event Date
              </label>
              <input
                id="date"
                type="date"
                required
                value={form.date}
                onChange={e => update('date', e.target.value)}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="startTime" className="block text-sm font-medium">
                Start Time
              </label>
              <input
                id="startTime"
                type="time"
                required
                value={form.startTime}
                onChange={e => update('startTime', e.target.value)}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="endTime" className="block text-sm font-medium">
                End Time
              </label>
              <input
                id="endTime"
                type="time"
                required
                value={form.endTime}
                onChange={e => update('endTime', e.target.value)}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="venue" className="block text-sm font-medium">
                Venue
              </label>
              <input
                id="venue"
                type="text"
                required
                value={form.venue}
                onChange={e => update('venue', e.target.value)}
                placeholder="Main Auditorium"
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="contactInformation" className="block text-sm font-medium">
                Contact Information
              </label>
              <input
                id="contactInformation"
                type="text"
                required
                value={form.contactInformation}
                onChange={e => update('contactInformation', e.target.value)}
                placeholder="club@campusloop.edu"
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="regStart" className="block text-sm font-medium">
                Registration Opens
              </label>
              <input
                id="regStart"
                type="date"
                required
                value={form.registrationStart}
                onChange={e => update('registrationStart', e.target.value)}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="regDeadline" className="block text-sm font-medium">
                Registration Deadline
              </label>
              <input
                id="regDeadline"
                type="date"
                required
                value={form.registrationDeadline}
                onChange={e => update('registrationDeadline', e.target.value)}
                className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="eligibility" className="block text-sm font-medium">
              Eligibility Criteria
            </label>
            <input
              id="eligibility"
              type="text"
              value={form.eligibility}
              onChange={e => update('eligibility', e.target.value)}
              className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
            />
          </div>
        </div>

        {/* Schedule Builder */}
        <div className="cut-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Event Schedule</h2>
            <button type="button" onClick={addScheduleRow} className="key-btn min-h-[34px] px-3 text-xs">
              <Plus className="h-3.5 w-3.5" />
              <span>Add Slot</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {form.schedule.map((row, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={row.time}
                  onChange={e => updateScheduleRow(idx, 'time', e.target.value)}
                  placeholder="10:00"
                  className="h-9 w-28 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-2.5 font-mono text-sm"
                />
                <input
                  type="text"
                  value={row.activity}
                  onChange={e => updateScheduleRow(idx, 'activity', e.target.value)}
                  placeholder="Session title"
                  className="h-9 flex-1 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeScheduleRow(idx)}
                  className="key-btn min-h-[36px] px-2.5 text-[var(--color-danger)]"
                  aria-label="Remove slot"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column */}
      <aside className="space-y-6 lg:col-span-4">
        <CometDialPanel
          value={Number(form.capacity) || 10}
          onChange={val => update('capacity', val)}
          min={10}
          max={500}
          step={5}
          unit=" seats"
          label="Maximum Capacity"
          caption="Drag the dial or adjust the input below"
          size={170}
        />

        <div className="cut-panel p-6 space-y-4">
          <div>
            <label htmlFor="capacityInput" className="block text-sm font-medium">
              Exact Seat Capacity
            </label>
            <input
              id="capacityInput"
              type="number"
              min={1}
              max={10000}
              required
              value={form.capacity}
              onChange={e => update('capacity', e.target.value)}
              className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 font-mono text-sm"
            />
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium">
              Publication Status
            </label>
            <select
              id="status"
              value={form.status}
              onChange={e => update('status', e.target.value)}
              className="mt-1.5 h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="registration_open">Registration Open</option>
              <option value="registration_closed">Registration Closed</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.requiresApproval}
              onChange={e => update('requiresApproval', e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Require organizer approval for registrations</span>
          </label>

          <div>
            <label className="block text-sm font-medium">Event Banner (optional)</label>
            <label className="key-btn mt-2 w-full cursor-pointer text-xs">
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : 'Upload JPEG / PNG / WebP'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleBannerUpload} />
            </label>
            {form.bannerImage ? (
              <p className="mt-1.5 truncate font-mono text-xs text-[var(--color-success)]">
                Uploaded: {form.bannerImage}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            <button type="submit" disabled={submitting} className="key-btn key-btn--primary w-full">
              {submitting ? 'Saving...' : mode === 'edit' ? 'Save Event Changes' : 'Publish Event'}
            </button>
            {mode === 'create' ? (
              <button
                type="button"
                disabled={submitting}
                onClick={e => handleSubmit(e, 'draft')}
                className="key-btn w-full text-sm"
              >
                Save as Draft
              </button>
            ) : null}
          </div>
        </div>
      </aside>
    </form>
  );
}
