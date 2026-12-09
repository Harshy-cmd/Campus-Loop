'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { GridPulse } from '@/components/ui/grid-pulse';

const SEGMENTS: { text: string; accent?: boolean }[] = [
  { text: "Campus operations shouldn't live in group chats. CampusLoop gives every event" },
  { text: 'one verifiable record', accent: true },
  { text: '— from' },
  { text: 'first registration', accent: true },
  { text: 'to' },
  { text: 'final attendance.', accent: true }
];

const WORDS = SEGMENTS.flatMap((seg, segIdx) =>
  seg.text.split(' ').map((word, wordIdx, arr) => ({
    key: `${segIdx}-${wordIdx}`,
    word,
    accent: Boolean(seg.accent),
    trailingSpace:
      !(segIdx === SEGMENTS.length - 1 && wordIdx === arr.length - 1)
  }))
);

export function LandingPhilosophy() {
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

          const words = gsap.utils.toArray<HTMLElement>(
            '[data-anim="phil-word"]',
            section
          );
          if (!words.length) return;

          gsap.set(words, { opacity: 0.16 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: isDesktop ? 'top 78%' : 'top 85%',
              end: isDesktop ? 'center 45%' : 'center 55%',
              scrub: 0.3,
              invalidateOnRefresh: true
            }
          });

          tl.to(words, {
            opacity: 1,
            duration: 0.35,
            stagger: 0.06,
            ease: 'none'
          });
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
      id="philosophy"
      data-section="philosophy"
      className="landing-scene relative overflow-hidden bg-[var(--color-key-face)] border-b border-[var(--color-rule)]"
    >
      <GridPulse className="text-[var(--color-ink)]" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 text-center">
        <p
          data-anim="philosophy-text"
          data-grid-avoid
          className="font-[family-name:var(--font-display)] text-[26px] leading-[32px] md:text-[48px] md:leading-[56px] tracking-[-0.02em] font-bold text-[var(--color-ink)] text-balance"
        >
          {WORDS.map(item => (
            <span key={item.key}>
              <span
                data-anim="phil-word"
                className={`inline-block will-change-[opacity] ${
                  item.accent ? 'text-[var(--color-accent)]' : ''
                }`}
              >
                {item.word}
              </span>
              {item.trailingSpace ? ' ' : ''}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
