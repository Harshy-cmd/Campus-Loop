import { STATUS_LABELS } from '@/lib/constants';

const TONE_MAP = {
  registration_open: {
    pill: 'bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B]/80 dark:text-[#A7F3D0]',
    dot: 'bg-[#047857] dark:bg-[#34D399] animate-pulse'
  },
  published: {
    pill: 'bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B]/80 dark:text-[#A7F3D0]',
    dot: 'bg-[#047857] dark:bg-[#34D399]'
  },
  confirmed: {
    pill: 'bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B]/80 dark:text-[#A7F3D0]',
    dot: 'bg-[#047857] dark:bg-[#34D399]'
  },
  present: {
    pill: 'bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B]/80 dark:text-[#A7F3D0]',
    dot: 'bg-[#047857] dark:bg-[#34D399]'
  },
  approved: {
    pill: 'bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B]/80 dark:text-[#A7F3D0]',
    dot: 'bg-[#047857] dark:bg-[#34D399]'
  },
  active: {
    pill: 'bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B]/80 dark:text-[#A7F3D0]',
    dot: 'bg-[#047857] dark:bg-[#34D399]'
  },
  ongoing: {
    pill: 'bg-[#EEF4FF] text-[#0048AA] dark:bg-[#162447] dark:text-[#86A9FF]',
    dot: 'bg-[#0B5FD8] dark:bg-[#86A9FF] animate-pulse'
  },
  pending: {
    pill: 'bg-[#FEF3C7] text-[#78350F] dark:bg-[#78350F]/70 dark:text-[#FDE68A]',
    dot: 'bg-[#B45309] dark:bg-[#FBBF24]'
  },
  pending_review: {
    pill: 'bg-[#FEF3C7] text-[#78350F] dark:bg-[#78350F]/70 dark:text-[#FDE68A]',
    dot: 'bg-[#B45309] dark:bg-[#FBBF24]'
  },
  completed: {
    pill: 'bg-[#E2E8F0] text-[#1E293B] dark:bg-[#1E293B] dark:text-[#CBD5E1]',
    dot: 'bg-[#475569] dark:bg-[#94A3B8]'
  },
  draft: {
    pill: 'bg-[#E2E8F0] text-[#1E293B] dark:bg-[#1E293B] dark:text-[#CBD5E1]',
    dot: 'bg-[#475569] dark:bg-[#94A3B8]'
  },
  registration_closed: {
    pill: 'bg-[#E2E8F0] text-[#1E293B] dark:bg-[#1E293B] dark:text-[#CBD5E1]',
    dot: 'bg-[#475569] dark:bg-[#94A3B8]'
  },
  not_marked: {
    pill: 'bg-[#E2E8F0] text-[#1E293B] dark:bg-[#1E293B] dark:text-[#CBD5E1]',
    dot: 'bg-[#475569] dark:bg-[#94A3B8]'
  },
  cancelled: {
    pill: 'bg-[#FFE4E6] text-[#881337] dark:bg-[#881337]/70 dark:text-[#FECDD3]',
    dot: 'bg-[#BE123C] dark:bg-[#FB7185]'
  },
  rejected: {
    pill: 'bg-[#FFE4E6] text-[#881337] dark:bg-[#881337]/70 dark:text-[#FECDD3]',
    dot: 'bg-[#BE123C] dark:bg-[#FB7185]'
  },
  absent: {
    pill: 'bg-[#FFE4E6] text-[#881337] dark:bg-[#881337]/70 dark:text-[#FECDD3]',
    dot: 'bg-[#BE123C] dark:bg-[#FB7185]'
  },
  deactivated: {
    pill: 'bg-[#FFE4E6] text-[#881337] dark:bg-[#881337]/70 dark:text-[#FECDD3]',
    dot: 'bg-[#BE123C] dark:bg-[#FB7185]'
  }
};

export default function StatusBadge({ status, labelOverride }) {
  const tone = TONE_MAP[status] || TONE_MAP.completed;
  const label = labelOverride || STATUS_LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tone.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${tone.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
