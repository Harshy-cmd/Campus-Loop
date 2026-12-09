'use client';

import { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DarkModeSideRays } from '@/components/landing/SideRays';

export function LandingFeatures() {
  const sectionRef = useRef<HTMLElement>(null);
  const stepRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);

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
          const rows = gsap.utils.toArray<HTMLElement>(
            '[data-anim="feature-row"]',
            section
          );

          if (reduceMotion) return;

          const animateFeatureWidgets = (row: HTMLElement, idx: number) => {
            if (idx === 0) {
              const bar = row.querySelector<HTMLElement>('[data-anim="seat-bar"]');
              const countEl = row.querySelector<HTMLElement>('[data-anim="seat-count"]');
              if (bar) {
                gsap.fromTo(
                  bar,
                  { scaleX: 0 },
                  {
                    scaleX: 1,
                    transformOrigin: 'left center',
                    duration: 0.75,
                    ease: 'power3.out',
                    overwrite: 'auto'
                  }
                );
              }
              if (countEl) {
                const counter = { val: 0 };
                gsap.to(counter, {
                  val: 148,
                  duration: 0.75,
                  ease: 'power2.out',
                  onUpdate: () => {
                    countEl.textContent = `${Math.round(counter.val)} / 150`;
                  }
                });
              }
            } else if (idx === 1) {
              const pills = gsap.utils.toArray<HTMLElement>(
                '[data-anim="checkin-pill"]',
                row
              );
              const gaugeArc = row.querySelector<SVGCircleElement>(
                '[data-anim="feature-gauge-arc"]'
              );
              const turnoutEl = row.querySelector<HTMLElement>(
                '[data-anim="turnout-badge"]'
              );

              if (pills.length) {
                gsap.fromTo(
                  pills,
                  { y: 12, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    stagger: 0.1,
                    duration: 0.4,
                    ease: 'power2.out',
                    overwrite: 'auto'
                  }
                );
              }
              if (gaugeArc) {
                gsap.fromTo(
                  gaugeArc,
                  { strokeDashoffset: 138.2 },
                  { strokeDashoffset: 8, duration: 0.8, ease: 'power3.out', overwrite: 'auto' }
                );
              }
              if (turnoutEl) {
                const turnout = { val: 0 };
                gsap.to(turnout, {
                  val: 94.2,
                  duration: 0.8,
                  ease: 'power2.out',
                  onUpdate: () => {
                    turnoutEl.textContent = `${turnout.val.toFixed(1)}% Turnout`;
                  }
                });
              }
            }
          };

          if (!isDesktop) {
            rows.forEach((row, idx) => {
              gsap.from(row, {
                y: 18,
                opacity: 0,
                duration: 0.5,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: row,
                  start: 'top 86%',
                  once: true,
                  onEnter: () => animateFeatureWidgets(row, idx)
                }
              });
            });
            return;
          }

          if (rows.length < 3) return;
          const [f1, f2, f3] = rows;

          gsap.set(f1, { autoAlpha: 1, y: 0 });
          gsap.set([f2, f3], { autoAlpha: 0, y: 28 });

          let triggeredF2 = false;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: '+=1200',
              pin: true,
              pinSpacing: true,
              scrub: 0.35,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onEnter: () => animateFeatureWidgets(f1, 0),
              onUpdate: self => {
                const nextStep =
                  self.progress < 0.34 ? 0 : self.progress < 0.72 ? 1 : 2;
                if (stepRef.current !== nextStep) {
                  stepRef.current = nextStep;
                  setActiveStep(nextStep);
                }
                if (nextStep === 1 && !triggeredF2) {
                  triggeredF2 = true;
                  animateFeatureWidgets(f2, 1);
                }
              }
            }
          });

          // Swap 01 -> 02
          tl.to(f1, { autoAlpha: 0, y: -24, duration: 0.25, ease: 'power2.inOut' }, 0.26)
            .to(f2, { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.32)
            // Swap 02 -> 03
            .to(f2, { autoAlpha: 0, y: -24, duration: 0.25, ease: 'power2.inOut' }, 0.64)
            .to(f3, { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.7);
        },
        sectionRef
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="features"
      data-section="features"
      className="landing-scene relative bg-[var(--color-paper)] border-b border-[var(--color-rule)] overflow-hidden"
    >
      <DarkModeSideRays origin="top-right" />
      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 md:px-8 flex flex-col gap-5 md:gap-8">
        {/* Desktop Pinned Sub-step Indicator */}
        <div className="hidden lg:flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
          <span className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-accent)] uppercase">
            PLATFORM CAPABILITIES · 0{activeStep + 1} / 03
          </span>
          <div className="flex items-center gap-2">
            {['Atomic Seats', 'Live Check-in', 'Roster & CSV'].map((label, idx) => (
              <span
                key={label}
                className={`chamfer-sm px-3 py-1 font-[family-name:var(--font-outlier)] text-xs transition-colors ${
                  activeStep === idx
                    ? 'bg-[var(--cobalt-600)] text-white'
                    : 'bg-[var(--color-paper-2)] text-[var(--color-muted)]'
                }`}
              >
                0{idx + 1} · {label}
              </span>
            ))}
          </div>
        </div>

        <div className="landing-feature-deck">
          {/* 6a. Atomic Seat Reservation */}
          <div
            data-anim="feature-row"
            data-direction="left"
            className="landing-feature-slide grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-center will-change-transform"
          >
            <div
              data-anim="feature-copy"
              className="lg:col-span-5 flex flex-col gap-2 md:gap-3"
            >
              <span className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-accent)] uppercase">
                FEATURE · 01
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-[22px] leading-[28px] md:text-[36px] md:leading-[42px] font-bold text-[var(--color-ink)]">
                Atomic seat reservation
              </h3>
              <p className="text-[14px] md:text-[17px] leading-[21px] md:leading-[26px] text-[var(--color-ink-2)] text-pretty">
                Seats can never be overbooked, even under concurrent registrations.
              </p>
            </div>

            <div
              data-anim="feature-card"
              className="lg:col-span-7 chamfer-card bg-[var(--color-key-face)] border border-[var(--color-rule)] p-4 md:p-7 flex flex-col gap-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-[family-name:var(--font-display)] text-base md:text-xl font-semibold text-[var(--color-ink)]">
                  AI Systems Hackathon · Main Hall
                </span>
                <span className="chamfer-sm px-2.5 py-1 bg-[#D97706] text-[#1F1500] font-[family-name:var(--font-outlier)] text-xs font-semibold">
                  2 SEATS LEFT
                </span>
              </div>

              <div data-anim="seat-meter" className="flex flex-col gap-2">
                <div className="flex items-center justify-between font-[family-name:var(--font-outlier)] text-xs md:text-sm tabular-nums">
                  <span className="text-[var(--color-ink-2)]">
                    Reserved capacity
                  </span>
                  <span
                    data-anim="seat-count"
                    className="text-[var(--color-accent)] dark:text-[#22D3EE] font-bold tabular-nums"
                  >
                    148 / 150
                  </span>
                </div>
                <div className="w-full h-2.5 md:h-3 rounded-full bg-[var(--color-paper-3)] overflow-hidden">
                  <div
                    data-anim="seat-bar"
                    className="h-full bg-[var(--cobalt-600)] dark:bg-[#22D3EE] rounded-full will-change-transform"
                    style={{ width: '98.7%' }}
                  />
                </div>
              </div>

              <div className="p-3 md:p-4 rounded-[var(--radius-input)] bg-[var(--color-paper)] border border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-2 font-[family-name:var(--font-outlier)] text-xs">
                <span className="text-[var(--color-ink-2)]">
                  LOCK STATUS: SERIALIZABLE TRANSACTION
                </span>
                <span className="chamfer-sm px-2.5 py-1 bg-[#0D9488] text-[#052E2B] font-bold">
                  0 OVERFLOW
                </span>
              </div>
            </div>
          </div>

          {/* 6b. Live Check-in */}
          <div
            data-anim="feature-row"
            data-direction="right"
            className="landing-feature-slide grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-center will-change-transform"
          >
            <div
              data-anim="feature-card"
              className="order-2 lg:order-1 lg:col-span-7 chamfer-card bg-[var(--color-key-face)] border border-[var(--color-rule)] p-4 md:p-7 flex flex-col gap-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--color-rule)]">
                <div>
                  <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-accent)] dark:text-[#22D3EE]">
                    DOOR CHECK-IN · LIVE
                  </span>
                  <h4 className="font-[family-name:var(--font-display)] text-base md:text-xl font-semibold text-[var(--color-ink)]">
                    Registrants (148)
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 52 52"
                    aria-label="94.2 percent turnout gauge"
                  >
                    <circle
                      cx="26"
                      cy="26"
                      r="22"
                      fill="none"
                      stroke="var(--color-paper-3)"
                      strokeWidth="4.5"
                    />
                    <circle
                      data-anim="feature-gauge-arc"
                      cx="26"
                      cy="26"
                      r="22"
                      fill="none"
                      stroke="var(--accent-cyan)"
                      strokeWidth="4.5"
                      strokeDasharray="138.2"
                      strokeDashoffset="8"
                      strokeLinecap="round"
                      transform="rotate(-90 26 26)"
                    />
                  </svg>
                  <span
                    data-anim="turnout-badge"
                    className="font-[family-name:var(--font-outlier)] text-xs md:text-sm font-medium text-[var(--color-accent)] dark:text-[#22D3EE] tabular-nums"
                  >
                    94.2% Turnout
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div
                  data-anim="checkin-pill"
                  className="p-3 rounded-[var(--radius-input)] bg-[var(--color-paper)] border border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-ink)]">
                      Aarav Sharma
                    </p>
                    <p className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)] tabular-nums">
                      1RN22CS012
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="chamfer-sm px-3 py-1 bg-[#0D9488] text-[#052E2B] font-[family-name:var(--font-outlier)] text-xs font-semibold">
                      Present
                    </span>
                    <span className="chamfer-sm px-3 py-1 border border-[var(--color-rule)] text-[var(--color-muted)] font-[family-name:var(--font-outlier)] text-xs">
                      Absent
                    </span>
                  </div>
                </div>

                <div
                  data-anim="checkin-pill"
                  className="p-3 rounded-[var(--radius-input)] bg-[var(--color-paper)] border border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-ink)]">
                      Diya Venkatesh
                    </p>
                    <p className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)] tabular-nums">
                      1RN22AI047
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="chamfer-sm px-3 py-1 border border-[var(--color-rule)] text-[var(--color-muted)] font-[family-name:var(--font-outlier)] text-xs">
                      Present
                    </span>
                    <span className="chamfer-sm px-3 py-1 bg-[#BA1A1A] text-white font-[family-name:var(--font-outlier)] text-xs font-semibold">
                      Absent
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div
              data-anim="feature-copy"
              className="order-1 lg:order-2 lg:col-span-5 flex flex-col gap-2 md:gap-3"
            >
              <span className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-accent)] uppercase">
                FEATURE · 02
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-[22px] leading-[28px] md:text-[36px] md:leading-[42px] font-bold text-[var(--color-ink)]">
                Live check-in
              </h3>
              <p className="text-[14px] md:text-[17px] leading-[21px] md:leading-[26px] text-[var(--color-ink-2)] text-pretty">
                Mark Present or Absent in one tap from any phone at the venue
                entrance while turnout updates in real time.
              </p>
            </div>
          </div>

          {/* 6c. Roster & Announcements */}
          <div
            data-anim="feature-row"
            data-direction="left"
            className="landing-feature-slide grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-center will-change-transform"
          >
            <div
              data-anim="feature-copy"
              className="lg:col-span-5 flex flex-col gap-2 md:gap-3"
            >
              <span className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-accent)] uppercase">
                FEATURE · 03
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-[22px] leading-[28px] md:text-[36px] md:leading-[42px] font-bold text-[var(--color-ink)]">
                Roster &amp; announcements
              </h3>
              <p className="text-[14px] md:text-[17px] leading-[21px] md:leading-[26px] text-[var(--color-ink-2)] text-pretty">
                Export verified participant tables to CSV for academic credit and
                broadcast room updates directly to registered students.
              </p>
            </div>

            <div
              data-anim="feature-card"
              className="lg:col-span-7 chamfer-card bg-[var(--color-key-face)] border border-[var(--color-rule)] p-4 md:p-7 flex flex-col gap-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-[family-name:var(--font-display)] text-base md:text-xl font-semibold text-[var(--color-ink)]">
                  Verified Roster
                </span>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[var(--radius-input)] bg-[var(--cobalt-600)] text-white text-xs md:text-[13px] font-medium hover:bg-[var(--cobalt-700)] transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Export CSV Roster</span>
                </button>
              </div>

              <div className="p-3.5 md:p-4 rounded-[var(--radius-input)] bg-[var(--color-accent-wash)] border border-[var(--color-rule)] flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs md:text-[13px] font-medium text-[var(--color-accent)]">
                    Announce to registrants (148)
                  </span>
                  <span className="font-[family-name:var(--font-outlier)] text-[11px] text-[var(--color-muted)]">
                    INSTANT PUSH + IN-APP
                  </span>
                </div>
                <p className="text-xs md:text-[13px] leading-[19px] text-[var(--color-ink)]">
                  &ldquo;Doors open at 13:45 in Auditorium B. Please keep your
                  student ID ready for door check-in.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
