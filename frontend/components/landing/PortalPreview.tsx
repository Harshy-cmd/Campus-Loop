'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

type PortalRole = 'student' | 'organizer' | 'admin';

const TAB_ORDER: PortalRole[] = ['student', 'organizer', 'admin'];

const PORTALS: Record<
  PortalRole,
  {
    badge: string;
    heading: string;
    searchPlaceholder: string;
    footer: string;
    nav: string[];
    kpis: {
      label: string;
      value: string;
      stroke: string;
      path: string;
      valueClass: string;
    }[];
    chartTitle: string;
    bars: { x: number; y: number; h: number; fill: string }[];
  }
> = {
  student: {
    badge: 'STUDENT PORTAL',
    heading: 'Student Overview',
    searchPlaceholder: '⌘K Search events',
    footer: 'USN · 1RN22CS041',
    nav: ['My Events', 'Discover', 'Attendance Log', 'Notifications'],
    kpis: [
      {
        label: 'REGISTERED',
        value: '6',
        stroke: '#22D3EE',
        path: 'M2 20L30 14L60 16L90 8L118 4',
        valueClass: 'text-[#22D3EE]'
      },
      {
        label: 'VERIFIED PRESENT',
        value: '14',
        stroke: '#86A9FF',
        path: 'M2 18L30 16L60 10L90 12L118 3',
        valueClass: 'text-[#86A9FF]'
      },
      {
        label: 'ATTENDANCE RATE',
        value: '96.4%',
        stroke: '#22D3EE',
        path: 'M2 14L30 12L60 8L90 6L118 5',
        valueClass: 'text-[#22D3EE]'
      }
    ],
    chartTitle: 'SEMESTER PARTICIPATION TREND',
    bars: [
      { x: 20, y: 60, h: 40, fill: 'url(#landingPortalGrad)' },
      { x: 116, y: 40, h: 60, fill: 'url(#landingPortalGrad)' },
      { x: 212, y: 50, h: 50, fill: 'url(#landingPortalGrad)' },
      { x: 308, y: 20, h: 80, fill: 'url(#landingPortalGrad)' },
      { x: 404, y: 30, h: 70, fill: 'url(#landingPortalGrad)' },
      { x: 500, y: 12, h: 88, fill: 'url(#landingPortalGrad)' }
    ]
  },
  organizer: {
    badge: 'ORGANIZER PORTAL',
    heading: 'Organizer Command Center',
    searchPlaceholder: '⌘K Quick action',
    footer: 'IEEE STUDENT CHAPTER',
    nav: ['Managed Events', 'Live Check-in', 'Roster & CSV', 'Announcements'],
    kpis: [
      {
        label: 'ACTIVE EVENTS',
        value: '4',
        stroke: '#22D3EE',
        path: 'M2 18L40 14L80 8L118 6',
        valueClass: 'text-[#22D3EE]'
      },
      {
        label: 'TOTAL REGISTRANTS',
        value: '512',
        stroke: '#86A9FF',
        path: 'M2 20L40 12L80 10L118 2',
        valueClass: 'text-[#86A9FF]'
      },
      {
        label: 'CHECK-IN RATE',
        value: '92.8%',
        stroke: '#22D3EE',
        path: 'M2 12L40 10L80 6L118 4',
        valueClass: 'text-[#22D3EE]'
      }
    ],
    chartTitle: 'DOOR CHECK-IN VELOCITY (PER 15 MIN)',
    bars: [
      { x: 20, y: 70, h: 30, fill: '#0B5FD8' },
      { x: 116, y: 35, h: 65, fill: '#0B5FD8' },
      { x: 212, y: 15, h: 85, fill: '#22D3EE' },
      { x: 308, y: 25, h: 75, fill: '#22D3EE' },
      { x: 404, y: 55, h: 45, fill: '#0B5FD8' },
      { x: 500, y: 80, h: 20, fill: '#0B5FD8' }
    ]
  },
  admin: {
    badge: 'ADMIN PORTAL',
    heading: 'University Governance',
    searchPlaceholder: '⌘K Jump to club',
    footer: 'DEAN OF STUDENT AFFAIRS',
    nav: ['Moderation Queue', 'Provision Organizers', 'Campus Analytics', 'Audit Logs'],
    kpis: [
      {
        label: 'PENDING APPROVAL',
        value: '7',
        stroke: '#FBBF24',
        path: 'M2 10L40 16L80 12L118 18',
        valueClass: 'text-[#FBBF24]'
      },
      {
        label: 'VERIFIED ORGANIZERS',
        value: '64',
        stroke: '#86A9FF',
        path: 'M2 20L40 16L80 10L118 4',
        valueClass: 'text-[#86A9FF]'
      },
      {
        label: 'AUDIT INTEGRITY',
        value: '100%',
        stroke: '#22D3EE',
        path: 'M2 6L40 6L80 6L118 6',
        valueClass: 'text-[#22D3EE]'
      }
    ],
    chartTitle: 'CAMPUS EVENTS BY DEPARTMENT',
    bars: [
      { x: 20, y: 20, h: 80, fill: '#22D3EE' },
      { x: 116, y: 38, h: 62, fill: '#0B5FD8' },
      { x: 212, y: 45, h: 55, fill: '#0B5FD8' },
      { x: 308, y: 30, h: 70, fill: '#22D3EE' },
      { x: 404, y: 60, h: 40, fill: '#0B5FD8' },
      { x: 500, y: 50, h: 50, fill: '#0B5FD8' }
    ]
  }
};

export function LandingPortalPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const hasInteractedRef = useRef(false);
  const [role, setRole] = useState<PortalRole>('student');
  const activePortal = PORTALS[role];
  const activeIndex = TAB_ORDER.indexOf(role);

  // Entry reveal
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger, useGSAP);

      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 1024px)',
          isMobile: '(max-width: 1023px)',
          reduceMotion: '(prefers-reduced-motion: reduce)'
        },
        context => {
          const { isDesktop, reduceMotion } = context.conditions ?? {};
          if (reduceMotion) return;

          gsap.fromTo(
            '[data-anim="portal-shell"]',
            {
              y: isDesktop ? 28 : 16,
              opacity: 0,
              clipPath: 'inset(8% 0% 0% 0% round 14px)'
            },
            {
              y: 0,
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0% round 14px)',
              duration: 0.75,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: section,
                start: isDesktop ? 'top 78%' : 'top 85%',
                once: true
              }
            }
          );

          gsap.to('[data-anim="portal-shell"]', {
            y: isDesktop ? -16 : -6,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          });
        },
        sectionRef
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  // Segmented pill glide + panel cross-fade on role change
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const pill = section.querySelector<HTMLElement>('[data-anim="portal-pill"]');

      if (pill) {
        gsap.to(pill, {
          xPercent: activeIndex * 100,
          duration: reduceMotion ? 0 : 0.34,
          ease: 'power3.out'
        });
      }

      if (!hasInteractedRef.current || reduceMotion) return;

      gsap.fromTo(
        '[data-anim="portal-content"]',
        { opacity: 0, y: 10, scale: 0.992 },
        { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: 'power2.out', overwrite: 'auto' }
      );

      gsap.fromTo(
        '[data-anim="portal-bar"]',
        { scaleY: 0.35, transformOrigin: 'bottom center' },
        { scaleY: 1, duration: 0.4, stagger: 0.035, ease: 'power2.out', overwrite: 'auto' }
      );
    },
    { scope: sectionRef, dependencies: [role, activeIndex] }
  );

  const handleSelectRole = (nextRole: PortalRole) => {
    hasInteractedRef.current = true;
    setRole(nextRole);
  };

  return (
    <section
      ref={sectionRef}
      id="portals"
      data-section="portals"
      className="landing-scene bg-[var(--color-paper)] border-b border-[var(--color-rule)]"
    >
      <div className="max-w-6xl w-full mx-auto px-4 md:px-8 flex flex-col gap-4 md:gap-6">
        <div
          data-anim="reveal"
          className="flex flex-col items-center text-center gap-2 md:gap-3"
        >
          <span className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-accent)] uppercase">
            04 // ROLE PORTAL PREVIEW
          </span>
          <h2 className="font-[family-name:var(--font-display)] text-[28px] leading-[32px] md:text-[40px] md:leading-[44px] tracking-[-0.02em] font-bold text-[var(--color-ink)]">
            Inspect every workspace.
          </h2>

          {/* 3-Way Segmented Toggle with Sliding Pill */}
          <div
            role="tablist"
            aria-label="Portal workspace preview"
            className="relative grid grid-cols-3 p-1 rounded-full bg-[var(--color-paper-3)] border border-[var(--color-rule)] mt-1 w-full max-w-[360px]"
          >
            <span
              data-anim="portal-pill"
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/3)] rounded-full bg-[var(--cobalt-600)] shadow-xs will-change-transform"
            />
            {TAB_ORDER.map(tab => {
              const selected = role === tab;
              return (
                <button
                  key={tab}
                  id={`portal-tab-${tab}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`portal-panel-${tab}`}
                  onClick={() => handleSelectRole(tab)}
                  className={`relative z-10 py-2 rounded-full text-xs md:text-sm font-semibold capitalize transition-colors cursor-pointer ${
                    selected
                      ? 'text-white'
                      : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Portal Mockup Shell */}
        <div
          id={`portal-panel-${role}`}
          role="tabpanel"
          aria-labelledby={`portal-tab-${role}`}
          data-anim="portal-shell"
          className="chamfer-card landing-dark-surface text-[#F1F5F9] border overflow-hidden shadow-2xl will-change-transform"
        >
          <div
            data-anim="portal-content"
            className="grid grid-cols-1 md:grid-cols-12 will-change-transform"
          >
            <aside className="md:col-span-3 bg-[#0B0F1A] border-b md:border-b-0 md:border-r border-[#26324B] p-5 md:p-6 flex flex-col justify-between gap-4 md:gap-6">
              <div className="flex flex-col gap-3">
                <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--cobalt-300)] uppercase">
                  {activePortal.badge}
                </span>
                <nav
                  aria-label={`${role} preview navigation`}
                  className="flex flex-row md:flex-col gap-1 overflow-x-auto text-[13px] font-medium"
                >
                  {activePortal.nav.map((item, idx) => (
                    <span
                      key={item}
                      className={`px-3 py-2 rounded-[var(--radius-input)] whitespace-nowrap ${
                        idx === 0
                          ? 'bg-[#161E30] text-[#F1F5F9]'
                          : 'text-[#94A3B8]'
                      }`}
                    >
                      {item}
                    </span>
                  ))}
                </nav>
              </div>
              <span className="hidden md:block font-[family-name:var(--font-outlier)] text-xs text-[#94A3B8]">
                {activePortal.footer}
              </span>
            </aside>

            <div className="md:col-span-9 p-4 md:p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#26324B]">
                <h3 className="font-[family-name:var(--font-display)] text-lg md:text-2xl font-semibold text-[#F1F5F9]">
                  {activePortal.heading}
                </h3>
                <span className="chamfer-sm px-3 py-1 bg-[#0B0F1A] border border-[#26324B] font-[family-name:var(--font-outlier)] text-xs text-[#94A3B8]">
                  {activePortal.searchPlaceholder}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activePortal.kpis.map(kpi => (
                  <div
                    key={kpi.label}
                    className="chamfer-card landing-dark-surface-subtle border p-3.5 flex flex-col gap-1"
                  >
                    <span className="font-[family-name:var(--font-outlier)] text-[11px] text-[#94A3B8]">
                      {kpi.label}
                    </span>
                    <span
                      className={`font-[family-name:var(--font-outlier)] text-2xl md:text-3xl font-bold tabular-nums ${kpi.valueClass}`}
                    >
                      {kpi.value}
                    </span>
                    <svg
                      width="100%"
                      height="24"
                      viewBox="0 0 120 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d={kpi.path}
                        stroke={kpi.stroke}
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                ))}
              </div>

              <div className="chamfer-card bg-[#0B0F1A] border border-[#26324B] p-4 md:p-6 flex flex-col gap-2">
                <span className="font-[family-name:var(--font-outlier)] text-xs text-[#94A3B8]">
                  {activePortal.chartTitle}
                </span>
                <svg
                  width="100%"
                  height="82"
                  viewBox="0 0 600 110"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id="landingPortalGrad"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#0B5FD8" />
                      <stop offset="100%" stopColor="#22D3EE" />
                    </linearGradient>
                  </defs>
                  {activePortal.bars.map(bar => (
                    <rect
                      key={bar.x}
                      data-anim="portal-bar"
                      x={bar.x}
                      y={bar.y}
                      width="56"
                      height={bar.h}
                      rx="3"
                      fill={bar.fill}
                    />
                  ))}
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
