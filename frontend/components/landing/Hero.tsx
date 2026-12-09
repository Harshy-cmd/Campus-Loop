'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, BadgeCheck } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useLandingLenis } from '@/components/landing/SmoothScroll';
import SideRays from '@/components/landing/SideRays';

export function LandingHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo } = useLandingLenis();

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
          if (reduceMotion) {
            return;
          }

          // 1. Entrance reveal on load (transforms + opacity only — every element covered)
          const introTl = gsap.timeline({
            defaults: { ease: 'power3.out', duration: 0.7 }
          });

          introTl
            .from('[data-anim="hero-grid"]', {
              autoAlpha: 0,
              scale: 1.03,
              duration: 0.8
            })
            .from(
              '[data-anim="hero-glow"]',
              {
                autoAlpha: 0,
                scale: 0.92,
                duration: 0.9
              },
              0
            )
            .from(
              '[data-anim="hero-badge"]',
              {
                y: 14,
                autoAlpha: 0,
                duration: 0.45
              },
              0.08
            )
            .from(
              '[data-anim="hero-line"]',
              {
                yPercent: 105,
                autoAlpha: 0,
                stagger: 0.1,
                duration: 0.65
              },
              '-=0.25'
            )
            .from(
              '[data-anim="hero-sub"]',
              {
                y: 16,
                autoAlpha: 0,
                duration: 0.55
              },
              '-=0.35'
            )
            .from(
              '[data-anim="hero-cta-btn"]',
              {
                y: 14,
                autoAlpha: 0,
                stagger: 0.1,
                duration: 0.48
              },
              '-=0.35'
            )
            .from(
              '[data-anim="hero-layer"]',
              {
                y: 26,
                autoAlpha: 0,
                stagger: 0.1,
                duration: 0.65
              },
              '-=0.45'
            )
            .from(
              '[data-anim="hero-seat-fill"]',
              {
                scaleX: 0,
                transformOrigin: 'left center',
                duration: 0.75,
                ease: 'power2.out'
              },
              '-=0.3'
            )
            .from(
              '[data-anim="hero-gauge-ring"]',
              {
                scale: 0.86,
                rotate: -40,
                autoAlpha: 0,
                transformOrigin: '50% 50%',
                duration: 0.75,
                ease: 'back.out(1.4)'
              },
              '<'
            )
            .from(
              '[data-anim="hero-toast-chip"]',
              {
                scale: 0.85,
                autoAlpha: 0,
                stagger: 0.08,
                duration: 0.45
              },
              '-=0.4'
            );

          // 2. Layered parallax + glow/grid drift + exit handoff on scroll (targets wrapper so zero conflict with intro y)
          const parallaxDistances = isDesktop
            ? { '1': -28, '2': -58, '3': -88 }
            : { '1': -10, '2': -18, '3': -26 };

          const layers = gsap.utils.toArray<HTMLElement>(
            '[data-anim="hero-parallax"]',
            section
          );

          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true
            }
          });

          layers.forEach(layer => {
            const depth = layer.dataset.depth ?? '1';
            const yOffset =
              parallaxDistances[depth as keyof typeof parallaxDistances] ?? -24;
            scrollTl.to(
              layer,
              {
                y: yOffset,
                autoAlpha: 0.25,
                ease: 'none'
              },
              0
            );
          });

          scrollTl
            .fromTo(
              '[data-anim="hero-visual"]',
              { scale: isDesktop ? 1.12 : 1.04 },
              { scale: 1, ease: 'none' },
              0
            )
            .to(
              '[data-anim="hero-copy"]',
              {
                y: isDesktop ? -34 : -16,
                autoAlpha: 0.2,
                ease: 'none'
              },
              0
            )
            .to(
              '[data-anim="hero-glow"]',
              {
                x: isDesktop ? 42 : 16,
                y: isDesktop ? -32 : -12,
                scale: 1.08,
                ease: 'none'
              },
              0
            )
            .to(
              '[data-anim="hero-grid"]',
              {
                y: isDesktop ? -24 : -10,
                autoAlpha: 0.4,
                ease: 'none'
              },
              0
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
      id="hero"
      data-section="hero"
      className="landing-scene relative overflow-hidden landing-dark-band border-b border-[#26324B]"
    >
      <div
        data-anim="hero-grid"
        className="absolute inset-0 landing-dot-grid-dark pointer-events-none will-change-transform"
        aria-hidden="true"
      />
      <div
        data-anim="hero-glow"
        className="absolute inset-0 landing-cobalt-glow pointer-events-none will-change-transform"
        aria-hidden="true"
      />
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <SideRays
          rayColor1="#22D3EE"
          rayColor2="#568DFF"
          blend={0.62}
          origin="top-right"
          speed={2.2}
          intensity={1.75}
          spread={1.9}
          density={5}
          sharpness={0.48}
          falloff={1.55}
          glow={0.9}
          dust={0.22}
          followMouse={true}
          mouseInfluence={0.45}
          opacity={0.85}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Copy */}
        <div
          data-anim="hero-copy"
          className="lg:col-span-6 flex flex-col gap-5 md:gap-6 will-change-transform"
        >
          <div
            data-anim="hero-badge"
            className="chamfer-sm self-start inline-flex items-center gap-2 px-3 md:px-4 py-1 landing-dark-surface-subtle border"
          >
            <span
              className="w-2 h-2 rounded-full bg-[#22D3EE]"
              aria-hidden="true"
            />
            <span className="font-[family-name:var(--font-outlier)] text-xs font-medium tracking-[0.04em] text-[var(--cobalt-300)] uppercase">
              SYSTEM OF RECORD · v2.4
            </span>
          </div>

          <h1
            data-anim="hero-headline"
            className="font-[family-name:var(--font-display)] text-[32px] leading-[36px] tracking-[-0.02em] md:text-[52px] md:leading-[56px] xl:text-[62px] xl:leading-[66px] md:tracking-[-0.02em] font-bold text-[#F1F5F9] text-balance"
          >
            <span className="block overflow-hidden">
              <span data-anim="hero-line" className="inline-block will-change-transform">
                One loop for every{' '}
              </span>
            </span>
            <span className="block overflow-hidden">
              <span data-anim="hero-line" className="inline-block will-change-transform">
                campus event.
              </span>
            </span>
          </h1>

          <p
            data-anim="hero-sub"
            className="font-[family-name:var(--font-body)] text-[15px] leading-[24px] md:text-[18px] md:leading-[28px] text-[#C0C6DB] max-w-xl text-pretty"
          >
            Discover, register and check in — with seat counts that never
            overbook and attendance you can verify.
          </p>

          <div
            data-anim="hero-cta"
            className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 md:gap-4 pt-2"
          >
            <a
              href="#categories"
              data-anim="hero-cta-btn"
              onClick={e => {
                e.preventDefault();
                scrollTo('#categories', -84);
              }}
              className="inline-flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 rounded-[var(--radius-input)] bg-[var(--cobalt-600)] text-white text-sm font-semibold hover:bg-[var(--cobalt-700)] transition-colors"
            >
              <span>Explore events</span>
              <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>
            <Link
              href="/login"
              data-anim="hero-cta-btn"
              className="inline-flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 rounded-[var(--radius-input)] border border-[#26324B] bg-[#111726] text-[#F1F5F9] text-sm font-semibold hover:border-[var(--cobalt-300)] transition-colors"
            >
              <span>Sign in to your portal</span>
            </Link>
          </div>
        </div>

        {/* Right Layered Composition */}
        <div
          data-anim="hero-visual"
          className="lg:col-span-6 relative flex flex-col gap-3 md:gap-4 will-change-transform"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 md:gap-4 items-start">
            {/* Layer 1: Chamfered Event Card with Seat Meter */}
            <div data-anim="hero-parallax" data-depth="1" className="sm:col-span-8 will-change-transform">
              <article
                data-anim="hero-layer"
                className="chamfer-card landing-dark-surface border p-4 md:p-6 flex flex-col gap-3 md:gap-4 shadow-2xl will-change-transform"
              >
              <header className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <span className="font-[family-name:var(--font-outlier)] text-xs font-medium tracking-[0.04em] text-[#22D3EE] uppercase">
                    TECHNICAL · SEMINAR
                  </span>
                  <h2 className="font-[family-name:var(--font-display)] text-xl md:text-2xl font-semibold text-[#F1F5F9]">
                    Distributed Systems Colloquium
                  </h2>
                </div>
              </header>

              <div className="flex flex-col gap-1">
                <p className="font-[family-name:var(--font-outlier)] text-xs text-[#94A3B8] tabular-nums">
                  12 DEC 2026 · 14:00 IST · AUDITORIUM B
                </p>
                <p className="font-[family-name:var(--font-body)] text-[13px] text-[#C0C6DB]">
                  Dept. of Computer Science · Atomic seat lock enabled
                </p>
              </div>

              <div className="pt-2 border-t border-[#26324B] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[#C0C6DB]">
                    Seat capacity
                  </span>
                  <span className="font-[family-name:var(--font-outlier)] text-sm font-medium text-[#22D3EE] tabular-nums">
                    148 / 150
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#0B0F1A] overflow-hidden">
                  <div
                    data-anim="hero-seat-fill"
                    className="h-full bg-[#22D3EE] rounded-full will-change-transform"
                    style={{ width: '98.6%' }}
                  />
                </div>
              </div>
              </article>
            </div>

            {/* Layer 2: Radial Attendance Gauge */}
            <div data-anim="hero-parallax" data-depth="2" className="sm:col-span-4 sm:mt-6 will-change-transform">
              <div
                data-anim="hero-layer"
                className="chamfer-card landing-dark-surface-subtle border p-4 flex flex-col items-center justify-center gap-2 shadow-xl will-change-transform"
              >
              <svg
                width="88"
                height="88"
                viewBox="0 0 88 88"
                aria-label="94.2 percent attendance turnout"
              >
                <circle
                  cx="44"
                  cy="44"
                  r="36"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="7"
                />
                <circle
                  data-anim="hero-gauge-ring"
                  cx="44"
                  cy="44"
                  r="36"
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth="7"
                  strokeDasharray="226.2"
                  strokeDashoffset="13.1"
                  strokeLinecap="round"
                  transform="rotate(-90 44 44)"
                />
                <text
                  x="44"
                  y="48"
                  textAnchor="middle"
                  fill="#F1F5F9"
                  fontFamily="var(--font-outlier), monospace"
                  fontSize="15"
                  fontWeight="700"
                >
                  94.2%
                </text>
              </svg>
              <span className="font-[family-name:var(--font-outlier)] text-xs text-[#C0C6DB] text-center">
                LIVE TURNOUT
              </span>
              </div>
            </div>
          </div>

          {/* Layer 3: Registration Confirmed Toast */}
          <div data-anim="hero-parallax" data-depth="3" className="sm:self-end sm:w-10/12 will-change-transform">
            <div
              data-anim="hero-layer"
              className="chamfer-card landing-dark-surface-subtle border border-[var(--cobalt-600)] p-4 flex items-center justify-between gap-4 shadow-2xl will-change-transform"
            >
            <div className="flex items-center gap-3 md:gap-4 min-w-0">
              <span
                data-anim="hero-toast-chip"
                className="inline-flex items-center justify-center w-10 h-10 rounded-[var(--radius-input)] bg-[var(--cobalt-600)] text-white shrink-0"
              >
                <BadgeCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-[family-name:var(--font-display)] text-base md:text-lg font-semibold text-[#F1F5F9] truncate">
                  Registration confirmed
                </span>
                <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--cobalt-300)] tabular-nums truncate">
                  USN 1RN22CS041 · SEAT #148 LOCKED
                </span>
              </div>
            </div>
            <span
              data-anim="hero-toast-chip"
              className="chamfer-sm px-2 py-1 bg-[#0D9488] text-[#052E2B] font-[family-name:var(--font-outlier)] text-xs font-bold shrink-0"
            >
              VERIFIED
            </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
