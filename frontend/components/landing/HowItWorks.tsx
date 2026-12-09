'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DarkModeSideRays } from '@/components/landing/SideRays';

const STEPS = [
  {
    num: '01',
    title: 'Discover',
    desc: 'Browse verified campus events filtered by department, category, and live seat availability.',
    icon: (
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          x="8"
          y="8"
          width="40"
          height="40"
          rx="4"
          stroke="var(--cobalt-600)"
          strokeWidth="2"
        />
        <circle
          cx="26"
          cy="26"
          r="8"
          stroke="var(--accent-cyan)"
          strokeWidth="2"
        />
        <path
          d="M32 32L40 40"
          stroke="var(--accent-cyan)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    )
  },
  {
    num: '02',
    title: 'Register',
    desc: 'Reserve your seat in one click with your university USN — backed by atomic capacity locks.',
    icon: (
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <path
          d="M12 12H38L44 18V44H12V12Z"
          stroke="var(--cobalt-600)"
          strokeWidth="2"
        />
        <path
          d="M20 28L25 33L36 22"
          stroke="var(--accent-cyan)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  },
  {
    num: '03',
    title: 'Check in',
    desc: 'Organizers mark Present or Absent live at the door, writing directly to your verified history.',
    icon: (
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <circle
          cx="28"
          cy="28"
          r="18"
          stroke="var(--cobalt-600)"
          strokeWidth="2"
        />
        <circle
          cx="28"
          cy="28"
          r="10"
          stroke="var(--accent-cyan)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <circle cx="28" cy="28" r="3" fill="var(--accent-cyan)" />
      </svg>
    )
  }
];

export function LandingHowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);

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

          const stepCards = gsap.utils.toArray<HTMLElement>(
            '[data-anim="step-card"]',
            section
          );
          const reel = section.querySelector<HTMLElement>('[data-anim="num-reel"]');
          const pinTarget = section.querySelector<HTMLElement>('[data-anim="how-pin"]');

          if (!isDesktop) {
            stepCards.forEach((card, i) => {
              const numEl = card.querySelector<HTMLElement>('[data-anim="step-num"]');
              const tl = gsap.timeline({
                scrollTrigger: {
                  trigger: card,
                  start: 'top 85%',
                  once: true
                }
              });
              tl.from(card, {
                y: 18,
                opacity: 0,
                duration: 0.5,
                ease: 'power2.out'
              });
              if (numEl) {
                const counter = { val: 0 };
                tl.to(
                  counter,
                  {
                    val: i + 1,
                    duration: 0.55,
                    ease: 'power2.out',
                    onUpdate: () => {
                      numEl.textContent = `0${Math.max(1, Math.round(counter.val))}`;
                    }
                  },
                  0
                );
              }
            });
            return;
          }

          if (!pinTarget || stepCards.length < 3 || !reel) return;

          const [s1, s2, s3] = stepCards;
          const progressBar = section.querySelector<HTMLElement>('[data-anim="how-progress"]');
          gsap.set(reel, { yPercent: 0 });
          if (progressBar) {
            gsap.set(progressBar, { scaleX: 0.15, transformOrigin: 'left center' });
          }
          gsap.set(s1, { opacity: 1, scale: 1, borderColor: 'var(--cobalt-600)' });
          gsap.set([s2, s3], { opacity: 0.42, scale: 0.985 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: '+=1050',
              pin: true,
              pinSpacing: true,
              scrub: 0.35,
              anticipatePin: 1,
              invalidateOnRefresh: true
            }
          });

          if (progressBar) {
            tl.to(progressBar, { scaleX: 1, duration: 1, ease: 'none' }, 0);
          }

          // Transition 01 -> 02
          tl.to(reel, { yPercent: -33.3333, duration: 0.35, ease: 'power2.inOut' }, 0.15)
            .to(s1, { opacity: 0.45, scale: 0.985, borderColor: 'var(--color-rule)', duration: 0.35 }, 0.15)
            .to(s2, { opacity: 1, scale: 1, borderColor: 'var(--cobalt-600)', duration: 0.35 }, 0.15)
            // Transition 02 -> 03
            .to(reel, { yPercent: -66.6666, duration: 0.35, ease: 'power2.inOut' }, 0.58)
            .to(s2, { opacity: 0.45, scale: 0.985, borderColor: 'var(--color-rule)', duration: 0.35 }, 0.58)
            .to(s3, { opacity: 1, scale: 1, borderColor: 'var(--cobalt-600)', duration: 0.35 }, 0.58);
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
      id="how-it-works"
      data-section="how-it-works"
      className="landing-scene relative overflow-hidden bg-[var(--color-key-face)] border-b border-[var(--color-rule)]"
    >
      <DarkModeSideRays origin="top-left" />
      <div
        data-anim="how-pin"
        className="relative z-10 max-w-6xl w-full mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
      >
        <div
          data-anim="how-intro"
          className="lg:col-span-5 flex flex-col gap-3"
        >
          <span className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-accent)] uppercase">
            03 // WORKFLOW
          </span>
          <h2 className="font-[family-name:var(--font-display)] text-[28px] leading-[32px] md:text-[42px] md:leading-[46px] tracking-[-0.02em] font-bold text-[var(--color-ink)]">
            How it works
          </h2>
          <p className="text-[15px] md:text-[18px] leading-[24px] md:leading-[28px] text-[var(--color-ink-2)] text-pretty">
            Three deterministic steps replace fragmented forms, chat
            announcements, and paper sign-in sheets.
          </p>

          {/* Desktop Rolling Step Numeral Window */}
          <div className="hidden lg:flex flex-col gap-3 mt-4 pt-4 border-t border-[var(--color-rule)]">
            <div className="flex items-center gap-4">
              <span className="font-[family-name:var(--font-outlier)] text-xs uppercase text-[var(--color-muted)]">
                ACTIVE STEP
              </span>
              <div
                className="h-[64px] overflow-hidden"
                aria-hidden="true"
              >
                <div
                  data-anim="num-reel"
                  className="flex flex-col font-[family-name:var(--font-outlier)] text-[56px] leading-[64px] tracking-[-0.02em] font-bold text-[var(--color-accent)] tabular-nums will-change-transform"
                >
                  <span className="h-[64px] flex items-center">01</span>
                  <span className="h-[64px] flex items-center">02</span>
                  <span className="h-[64px] flex items-center">03</span>
                </div>
              </div>
              <span className="font-[family-name:var(--font-outlier)] text-sm text-[var(--color-muted)] tabular-nums">
                / 03
              </span>
            </div>
            <div className="w-full h-1 rounded-full bg-[var(--color-rule)] overflow-hidden" aria-hidden="true">
              <div
                data-anim="how-progress"
                className="h-full w-full bg-[var(--cobalt-600)] rounded-full will-change-transform"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3 md:gap-4">
          {STEPS.map(step => (
            <div
              key={step.num}
              data-anim="step-card"
              className="chamfer-card bg-[var(--color-paper)] border border-[var(--color-rule)] p-4 md:p-5 flex items-center justify-between gap-4 will-change-transform"
            >
              <div className="flex items-start gap-4">
                <span
                  data-anim="step-num"
                  className="font-[family-name:var(--font-outlier)] text-[28px] leading-[32px] md:text-[44px] md:leading-[48px] tracking-[-0.02em] font-bold text-[var(--color-accent)] tabular-nums shrink-0"
                >
                  {step.num}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-[family-name:var(--font-display)] text-xl md:text-2xl font-semibold text-[var(--color-ink)]">
                    {step.title}
                  </h3>
                  <p className="text-[14px] md:text-[15px] leading-[22px] md:leading-[24px] text-[var(--color-ink-2)]">
                    {step.desc}
                  </p>
                </div>
              </div>
              <div className="hidden sm:block">{step.icon}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
