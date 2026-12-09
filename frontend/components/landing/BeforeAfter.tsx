'use client';

import { useRef, useState } from 'react';
import { BadgeCheck, MessagesSquare } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DarkModeSideRays } from '@/components/landing/SideRays';

export function LandingBeforeAfter() {
  const sectionRef = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const isPinnedModeRef = useRef(false);
  const modeRef = useRef<'scattered' | 'systematic'>('scattered');

  const [mode, setMode] = useState<'scattered' | 'systematic'>('scattered');
  const isSys = mode === 'systematic';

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
          const scatteredEl = section.querySelector<HTMLElement>('#state-scattered');
          const systematicEl = section.querySelector<HTMLElement>('#state-systematic');
          const pinTarget = section.querySelector<HTMLElement>('[data-anim="before-after-pin"]');
          if (!scatteredEl || !systematicEl || !pinTarget) return;

          if (reduceMotion || !isDesktop) {
            isPinnedModeRef.current = false;
            stRef.current = null;
            gsap.set([scatteredEl, systematicEl], { clearProps: 'all' });

            if (!reduceMotion) {
              gsap.from('[data-anim="ba-header-item"], [data-anim="ba-toggle"]', {
                y: 16,
                autoAlpha: 0,
                stagger: 0.08,
                duration: 0.5,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: section,
                  start: 'top 85%',
                  once: true
                }
              });
              gsap.from('[data-anim="ba-chat-msg"], [data-anim="ba-broken-summary"]', {
                y: 18,
                autoAlpha: 0,
                stagger: 0.08,
                duration: 0.5,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: pinTarget,
                  start: 'top 80%',
                  once: true
                }
              });
            }
            return;
          }

          // Desktop: 1) Entrance stagger before pin engages
          gsap.from('[data-anim="ba-header-item"], [data-anim="ba-toggle"]', {
            y: 18,
            autoAlpha: 0,
            stagger: 0.07,
            duration: 0.5,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              once: true
            }
          });

          // Desktop: 2) Pin stage and scrub transition from chaos -> single record -> scene exit
          isPinnedModeRef.current = true;
          gsap.set(scatteredEl, { autoAlpha: 1, y: 0, scale: 1 });
          gsap.set(systematicEl, { autoAlpha: 0, y: 24, scale: 0.985 });
          gsap.set('[data-anim="ba-table-row"]', { y: 12, autoAlpha: 0 });
          gsap.set('[data-anim="ba-chip"]', { scale: 0.88, autoAlpha: 0 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: '+=900',
              pin: true,
              pinSpacing: true,
              scrub: 0.35,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: self => {
                const nextMode = self.progress >= 0.48 ? 'systematic' : 'scattered';
                if (modeRef.current !== nextMode) {
                  modeRef.current = nextMode;
                  setMode(nextMode);
                }
              }
            }
          });

          stRef.current = tl.scrollTrigger ?? null;

          tl.to(
            '[data-anim="ba-chat-msg"]',
            {
              x: (i: number) => (i % 2 === 0 ? -18 : 18),
              y: -14,
              rotate: (i: number) => (i % 2 === 0 ? -1.5 : 1.5),
              autoAlpha: 0,
              stagger: 0.05,
              duration: 0.32,
              ease: 'power2.in'
            },
            0.04
          )
            .to(
              '[data-anim="ba-file-row"]',
              {
                x: 16,
                autoAlpha: 0,
                stagger: 0.05,
                duration: 0.28,
                ease: 'power2.in'
              },
              0.08
            )
            .to(
              scatteredEl,
              {
                autoAlpha: 0,
                y: -22,
                scale: 0.98,
                duration: 0.36,
                ease: 'power2.inOut'
              },
              0.16
            )
            .to(
              systematicEl,
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.36,
                ease: 'power2.out'
              },
              0.4
            )
            .to(
              '[data-anim="ba-table-row"]',
              {
                y: 0,
                autoAlpha: 1,
                stagger: 0.06,
                duration: 0.25,
                ease: 'power2.out'
              },
              0.52
            )
            .to(
              '[data-anim="ba-chip"]',
              {
                scale: 1,
                autoAlpha: 1,
                stagger: 0.04,
                duration: 0.22,
                ease: 'back.out(1.4)'
              },
              0.62
            )
            .to(
              pinTarget,
              {
                y: -14,
                scale: 0.99,
                duration: 0.14,
                ease: 'power1.inOut'
              },
              0.86
            );

          return () => {
            isPinnedModeRef.current = false;
            stRef.current = null;
          };
        },
        sectionRef
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const handleToggle = (nextMode: 'scattered' | 'systematic') => {
    modeRef.current = nextMode;
    setMode(nextMode);

    const st = stRef.current;
    if (isPinnedModeRef.current && st) {
      const targetScroll =
        nextMode === 'systematic'
          ? st.start + (st.end - st.start) * 0.92
          : st.start + 4;
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="before-after"
      data-section="before-after"
      className="landing-scene relative overflow-hidden bg-[var(--color-paper)] border-b border-[var(--color-rule)]"
    >
      <DarkModeSideRays origin="top-right" />
      <div
        data-anim="before-after-pin"
        className="relative z-10 max-w-6xl w-full mx-auto px-4 md:px-8 flex flex-col gap-5 md:gap-6"
      >
        <div
          data-anim="reveal"
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <span
              data-anim="ba-header-item"
              className="font-[family-name:var(--font-outlier)] text-xs font-medium tracking-[0.04em] text-[var(--color-accent)] uppercase"
            >
              01 // SYSTEMATIC REPLACEMENT
            </span>
            <h2
              data-anim="ba-header-item"
              className="font-[family-name:var(--font-display)] text-[28px] leading-[32px] md:text-[38px] md:leading-[42px] lg:text-[44px] lg:leading-[48px] tracking-[-0.02em] font-bold text-[var(--color-ink)] text-balance"
            >
              If only campus events ran on one source of truth.
            </h2>
          </div>

          <div
            data-anim="ba-toggle"
            role="tablist"
            aria-label="Before and after comparison"
            className="inline-flex p-1 rounded-full bg-[var(--color-paper-3)] border border-[var(--color-rule)] gap-1 self-start"
          >
            <button
              id="btn-scattered"
              role="tab"
              type="button"
              aria-selected={!isSys}
              aria-controls="state-scattered"
              onClick={() => handleToggle('scattered')}
              className={`inline-flex items-center gap-2 px-4 md:px-6 py-2 rounded-full text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                !isSys
                  ? 'bg-[var(--color-key-face)] text-[var(--color-ink)] border border-[var(--color-rule)] shadow-xs'
                  : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
              }`}
            >
              <MessagesSquare className="h-4 w-4" aria-hidden="true" />
              <span>Scattered</span>
            </button>
            <button
              id="btn-systematic"
              role="tab"
              type="button"
              aria-selected={isSys}
              aria-controls="state-systematic"
              onClick={() => handleToggle('systematic')}
              className={`inline-flex items-center gap-2 px-4 md:px-6 py-2 rounded-full text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                isSys
                  ? 'bg-[var(--cobalt-600)] text-white shadow-xs'
                  : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
              }`}
            >
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              <span>Systematic</span>
            </button>
          </div>
        </div>

        {/* Comparison Stage (stacked grid cell on lg+ for zero-reflow scrub) */}
        <div
          data-anim="before-after-stage"
          className="relative grid grid-cols-1 items-start"
        >
          {/* State A: Scattered */}
          <div
            id="state-scattered"
            role="tabpanel"
            aria-labelledby="btn-scattered"
            data-active={!isSys ? 'true' : 'false'}
            className={`landing-ba-panel lg:col-start-1 lg:row-start-1 chamfer-card bg-[var(--color-key-face)] border border-[var(--color-rule)] p-5 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 shadow-[var(--shadow-card)] will-change-transform ${
              isSys ? 'hidden lg:grid' : 'grid'
            }`}
          >
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div
                data-anim="ba-chat-msg"
                className="p-4 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] max-w-md will-change-transform"
              >
                <p className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-danger)] mb-1">
                  CS-DEPT WHATSAPP · 11:42 PM
                </p>
                <p className="text-[15px] leading-[24px] text-[var(--color-ink)]">
                  &ldquo;Wait, is the Robotics workshop in Lab 204 or Auditorium
                  B? Nobody updated the pinned message.&rdquo;
                </p>
              </div>
              <div
                data-anim="ba-chat-msg"
                className="p-4 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] max-w-md lg:self-end will-change-transform"
              >
                <p className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-warn)] mb-1">
                  ORGANIZER THREAD · 12:08 AM
                </p>
                <p className="text-[15px] leading-[24px] text-[var(--color-ink)]">
                  &ldquo;Who&apos;s actually attending? We have 194 responses on
                  the Google Form for 120 seats.&rdquo;
                </p>
              </div>
              <div
                data-anim="ba-chat-msg"
                className="p-4 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] max-w-md will-change-transform"
              >
                <p className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-muted)] mb-1">
                  DEAN OFFICE · NEXT MORNING
                </p>
                <p className="text-[15px] leading-[24px] text-[var(--color-ink)]">
                  &ldquo;Send the verified attendance sheet before 4 PM — not
                  the screenshot of the chat poll.&rdquo;
                </p>
              </div>
            </div>

            <div
              data-anim="ba-broken-summary"
              className="lg:col-span-5 flex flex-col justify-between gap-4 p-5 md:p-6 rounded-[var(--radius-input)] bg-[var(--color-paper)] border border-[var(--color-rule)]"
            >
              <div className="flex flex-col gap-2">
                <span className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-danger)] uppercase">
                  BROKEN WORKFLOW
                </span>
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--color-ink)]">
                  3 spreadsheets, 4 chat groups, zero audit trail
                </h3>
              </div>

              <div className="flex flex-col gap-2 font-[family-name:var(--font-outlier)] text-xs text-[var(--color-ink-2)]">
                <div
                  data-anim="ba-file-row"
                  className="p-2.5 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-key-face)] flex items-center justify-between gap-2 will-change-transform"
                >
                  <span className="truncate">Final_Roster_v7_REAL.xlsx</span>
                  <span className="text-[var(--color-danger)] font-semibold shrink-0">
                    CONFLICT
                  </span>
                </div>
                <div
                  data-anim="ba-file-row"
                  className="p-2.5 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-key-face)] flex items-center justify-between gap-2 will-change-transform"
                >
                  <span className="truncate">Form_Responses_Backup.csv</span>
                  <span className="text-[var(--color-warn)] font-semibold shrink-0">
                    OVERBOOKED
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* State B: Systematic */}
          <div
            id="state-systematic"
            role="tabpanel"
            aria-labelledby="btn-systematic"
            data-active={isSys ? 'true' : 'false'}
            className={`landing-ba-panel lg:col-start-1 lg:row-start-1 chamfer-card bg-[var(--color-key-face)] border border-[var(--cobalt-600)] dark:border-[var(--cobalt-300)] p-5 md:p-8 flex flex-col gap-6 shadow-[var(--shadow-card)] will-change-transform ${
              !isSys ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    data-anim="ba-chip"
                    className="chamfer-sm px-2.5 py-1 bg-[#0D9488] text-[#052E2B] font-[family-name:var(--font-outlier)] text-xs font-bold"
                  >
                    VERIFIED · OPEN
                  </span>
                  <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)] tabular-nums">
                    EVENT ID #CL-2026-084
                  </span>
                </div>
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--color-ink)]">
                  Autonomous Robotics Workshop
                </h3>
              </div>

              <div className="sm:text-right">
                <p className="text-[13px] font-medium text-[var(--color-muted)]">
                  Atomic Seat Meter
                </p>
                <p className="font-[family-name:var(--font-outlier)] text-2xl md:text-4xl font-bold text-[var(--color-accent)] dark:text-[#22D3EE] tabular-nums">
                  118 / 120
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[540px]">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)]">
                    <th className="py-2 pr-4">USN</th>
                    <th className="py-2 pr-4">STUDENT</th>
                    <th className="py-2 pr-4">DEPARTMENT</th>
                    <th className="py-2 text-right">ATTENDANCE</th>
                  </tr>
                </thead>
                <tbody className="text-[15px] divide-y divide-[var(--color-rule)]">
                  <tr data-anim="ba-table-row">
                    <td className="py-2.5 pr-4 font-[family-name:var(--font-outlier)] text-sm tabular-nums">
                      1RN22CS041
                    </td>
                    <td className="py-2.5 pr-4">Ananya Deshmukh</td>
                    <td className="py-2.5 pr-4 text-[var(--color-ink-2)]">
                      Computer Science
                    </td>
                    <td className="py-2.5 text-right">
                      <span
                        data-anim="ba-chip"
                        className="chamfer-sm px-2.5 py-1 bg-[#0D9488] text-[#052E2B] font-[family-name:var(--font-outlier)] text-xs font-semibold inline-block"
                      >
                        Present
                      </span>
                    </td>
                  </tr>
                  <tr data-anim="ba-table-row">
                    <td className="py-2.5 pr-4 font-[family-name:var(--font-outlier)] text-sm tabular-nums">
                      1RN22EC088
                    </td>
                    <td className="py-2.5 pr-4">Rohan Kulkarni</td>
                    <td className="py-2.5 pr-4 text-[var(--color-ink-2)]">
                      Electronics
                    </td>
                    <td className="py-2.5 text-right">
                      <span
                        data-anim="ba-chip"
                        className="chamfer-sm px-2.5 py-1 bg-[#0D9488] text-[#052E2B] font-[family-name:var(--font-outlier)] text-xs font-semibold inline-block"
                      >
                        Present
                      </span>
                    </td>
                  </tr>
                  <tr data-anim="ba-table-row">
                    <td className="py-2.5 pr-4 font-[family-name:var(--font-outlier)] text-sm tabular-nums">
                      1RN22ME019
                    </td>
                    <td className="py-2.5 pr-4">Meera Nair</td>
                    <td className="py-2.5 pr-4 text-[var(--color-ink-2)]">
                      Mechanical
                    </td>
                    <td className="py-2.5 text-right">
                      <span
                        data-anim="ba-chip"
                        className="chamfer-sm px-2.5 py-1 bg-[var(--cobalt-100)] text-[var(--cobalt-900)] dark:bg-[#162447] dark:text-[#86A9FF] font-[family-name:var(--font-outlier)] text-xs font-semibold inline-block"
                      >
                        Confirmed
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
