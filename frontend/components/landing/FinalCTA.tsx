'use client';

import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { LandingFooter } from './Footer';
import SideRays from '@/components/landing/SideRays';

export function LandingFinalCTA() {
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

          gsap.from('[data-anim="final-cta-item"]', {
            y: isDesktop ? 24 : 16,
            opacity: 0,
            stagger: 0.1,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: isDesktop ? 'top 80%' : 'top 85%',
              once: true
            }
          });

          gsap.fromTo(
            '[data-anim="final-glow"]',
            { scale: 0.94, opacity: 0.75 },
            {
              scale: 1.06,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: true,
                invalidateOnRefresh: true
              }
            }
          );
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
      id="final-cta"
      data-section="final-cta"
      className="landing-scene relative overflow-hidden !justify-between !pb-0 landing-dark-band landing-dot-grid-dark"
    >
      <div
        data-anim="final-glow"
        className="absolute inset-0 landing-cobalt-glow-center pointer-events-none will-change-transform"
        aria-hidden="true"
      />
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <SideRays
          rayColor1="#568DFF"
          rayColor2="#22D3EE"
          blend={0.55}
          origin="top-left"
          speed={1.9}
          intensity={1.4}
          spread={2.1}
          density={5}
          sharpness={0.45}
          falloff={1.65}
          glow={0.75}
          dust={0.18}
          followMouse={true}
          mouseInfluence={0.4}
          opacity={0.75}
        />
      </div>
      <div className="relative flex-1 w-full flex items-center justify-center py-6 md:py-8">
        <div
          data-anim="final-cta"
          className="relative max-w-4xl mx-auto px-4 md:px-8 text-center flex flex-col items-center gap-4 md:gap-5"
        >
          <h2
            data-anim="final-cta-item"
            className="font-[family-name:var(--font-display)] text-[32px] leading-[36px] md:text-[52px] md:leading-[56px] tracking-[-0.02em] font-bold text-[#F1F5F9] text-balance"
          >
            Ready to close the loop?
          </h2>
          <p
            data-anim="final-cta-item"
            className="text-[15px] md:text-[17px] leading-[24px] md:leading-[26px] text-[#C0C6DB] max-w-xl"
          >
            Deploy one verifiable system of record for every club, department, and
            auditorium on campus.
          </p>
          <div
            data-anim="final-cta-item"
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 md:gap-4 pt-1 w-full sm:w-auto"
          >
            <Link
              href="/register"
              className="px-8 py-3 rounded-[var(--radius-input)] bg-[var(--cobalt-600)] text-white text-sm font-semibold hover:bg-[var(--cobalt-700)] transition-colors text-center"
            >
              Get started
            </Link>
            <Link
              href="/login"
              className="px-8 py-3 rounded-[var(--radius-input)] border border-[#26324B] bg-[#111726] text-[#F1F5F9] text-sm font-semibold hover:border-[var(--cobalt-300)] transition-colors text-center"
            >
              Sign in to your portal
            </Link>
          </div>
        </div>
      </div>
      <LandingFooter />
    </section>
  );
}
