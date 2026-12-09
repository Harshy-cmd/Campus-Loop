'use client';

import { useId } from 'react';

export default function RadialGauge({
  value = 0,
  size = 160,
  strokeWidth = 12,
  label = '',
  sublabel = ''
}) {
  const gradId = useId();
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#0B5FD8" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[#E2E6F0] dark:text-[#1E283D]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span className="font-[family-name:var(--font-outlier)] text-2xl font-semibold tracking-tight tabular-nums text-[var(--color-ink)]">
          {Math.round(clamped)}
          <span className="text-base font-medium text-[var(--color-muted)]">%</span>
        </span>
        {label ? (
          <span className="mt-0.5 font-[family-name:var(--font-outlier)] text-[11px] text-[var(--color-ink-2)] tabular-nums">
            {label}
          </span>
        ) : null}
        {sublabel ? (
          <span className="text-[11px] text-[var(--color-muted)]">{sublabel}</span>
        ) : null}
      </div>
    </div>
  );
}
