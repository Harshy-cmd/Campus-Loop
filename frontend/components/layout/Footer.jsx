'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Network } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/dashboard')) {
    return null;
  }

  return (
    <footer className="border-t border-[var(--color-rule)] bg-[var(--color-key-face)] py-8">
      <div className="cobalt-container flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-base font-semibold text-[var(--color-ink)]">
            <span className="chamfer-sm inline-flex h-6 w-6 items-center justify-center bg-[#0048AA] dark:bg-[#0B5FD8] text-white">
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>CampusLoop</span>
          </Link>
          <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)]">
            v2.4 · Cobalt Edition
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[var(--color-ink-2)]">
          <Link href="/events" className="hover:text-[var(--color-accent)]">
            Discover Events
          </Link>
          <Link href="/about" className="hover:text-[var(--color-accent)]">
            About
          </Link>
          <Link href="/login" className="hover:text-[var(--color-accent)]">
            Portal Sign In
          </Link>
          <span className="text-[var(--color-muted)]">
            Precision campus event discovery, registration &amp; attendance.
          </span>
        </div>
      </div>
    </footer>
  );
}
