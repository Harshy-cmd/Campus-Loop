'use client';

export default function DashboardNav({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="border-b border-[var(--color-rule)] bg-[var(--color-key-face)]/75 backdrop-blur-sm">
      <div className="cobalt-container flex flex-col gap-4 py-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow ? <div className="eyebrow-label mb-1.5">{eyebrow}</div> : null}
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {subtitle ? <p className="mt-1 text-sm text-[var(--color-ink-2)]">{subtitle}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div> : null}
      </div>
    </div>
  );
}
