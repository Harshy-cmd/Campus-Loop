'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';

export function LandingFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      data-section="footer"
      className="relative w-full landing-dark-surface text-[#F1F5F9] border-t border-[#26324B] py-5 md:py-7"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-8">
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <svg
                width="24"
                height="24"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M14 3L24 8.5V19.5L14 25L4 19.5V8.5L14 3Z"
                  stroke="var(--accent-cyan)"
                  strokeWidth="2"
                />
                <circle
                  cx="14"
                  cy="14"
                  r="4"
                  fill="var(--cobalt-600)"
                  stroke="var(--cobalt-300)"
                  strokeWidth="1.5"
                />
              </svg>
              <span className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#F1F5F9]">
                CampusLoop
              </span>
            </div>
            <p className="text-[13px] leading-[20px] text-[#94A3B8] max-w-xs">
              Infrastructure for university event discovery, atomic seat
              reservation, and verifiable attendance.
            </p>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-2">
            <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--cobalt-300)] uppercase">
              Platform
            </span>
            <Link
              href="/events"
              className="text-[13px] text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              Events
            </Link>
            <a
              href="#how-it-works"
              className="text-[13px] text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              How it works
            </a>
            <a
              href="#telemetry"
              className="text-[13px] text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              Telemetry
            </a>
            <a
              href="#trust"
              className="text-[13px] text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              Security
            </a>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-2">
            <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--cobalt-300)] uppercase">
              Portals
            </span>
            <Link
              href="/login"
              className="text-[13px] text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              Student Portal
            </Link>
            <Link
              href="/login"
              className="text-[13px] text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              Organizer Portal
            </Link>
            <Link
              href="/login"
              className="text-[13px] text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              Admin Portal
            </Link>
            <a
              href="#faq"
              className="text-[13px] text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              FAQ
            </a>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-2">
            <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--cobalt-300)] uppercase">
              Campus Dispatch
            </span>
            <p className="text-[13px] text-[#94A3B8]">
              Release notes and semester infrastructure updates.
            </p>
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 mt-1"
            >
              <label htmlFor="landing-footer-email" className="sr-only">
                University email
              </label>
              <input
                id="landing-footer-email"
                type="email"
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="you@university.edu"
                className="flex-1 min-w-0 rounded-[var(--radius-input)] bg-[#0B0F1A] border border-[#26324B] px-3.5 py-2 text-[13px] text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[var(--cobalt-300)] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-[var(--radius-input)] bg-[var(--cobalt-600)] text-white text-[13px] font-medium hover:bg-[var(--cobalt-700)] transition-colors cursor-pointer shrink-0"
              >
                {subscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        <div className="pt-6 border-t border-[#26324B] flex items-center justify-between gap-4">
          <span className="font-[family-name:var(--font-outlier)] text-xs text-[#94A3B8]">
            © 2026 CampusLoop
          </span>
          <div className="flex items-center gap-4 text-[#94A3B8]">
            <a
              href="#hero"
              aria-label="CampusLoop GitHub"
              className="hover:text-[#F1F5F9]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
            </a>
            <a
              href="#hero"
              aria-label="CampusLoop LinkedIn"
              className="hover:text-[#F1F5F9]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
