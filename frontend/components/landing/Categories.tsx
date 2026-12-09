'use client';

import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { EVENT_CATEGORIES } from '@/lib/constants';
import { useLandingLenis } from '@/components/landing/SmoothScroll';
import { DarkModeSideRays } from '@/components/landing/SideRays';

export function LandingCategories() {
  const sectionRef = useRef<HTMLElement>(null);
  const hoverFactorRef = useRef(1);
  const { getVelocity } = useLandingLenis();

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

          const track = section.querySelector<HTMLElement>(
            '[data-anim="marquee-track"]'
          );
          const wrapEl = section.querySelector<HTMLElement>(
            '[data-anim="marquee-wrap"]'
          );
          if (!track || !wrapEl) return;

          // 1. Entrance reveal for heading + marquee container
          gsap.from('[data-anim="cat-header-item"]', {
            y: 18,
            autoAlpha: 0,
            stagger: 0.08,
            duration: 0.55,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 82%',
              once: true
            }
          });

          gsap.from(wrapEl, {
            y: 16,
            autoAlpha: 0,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              once: true
            }
          });

          // 2. Seamless Lenis-velocity-driven bidirectional marquee
          const setX = gsap.quickSetter(track, 'xPercent');
          const wrapPercent = gsap.utils.wrap(-50, 0);
          const baseSpeed = isDesktop ? 1.85 : 2.35; // % of track per second
          let currentX = 0;
          let direction = -1; // default leftwards
          let smoothBoost = 0;

          const tick = (_time: number, deltaTime: number) => {
            const dt = Math.min(0.05, deltaTime / 1000);
            const rawVel = getVelocity();

            if (Math.abs(rawVel) > 0.25) {
              direction = rawVel > 0 ? -1 : 1;
            }

            const targetBoost = Math.min(6.5, Math.abs(rawVel) * 0.22);
            smoothBoost += (targetBoost - smoothBoost) * 0.14;

            const speed =
              (baseSpeed + smoothBoost) * hoverFactorRef.current * direction;
            currentX = wrapPercent(currentX + speed * dt);
            setX(currentX);
          };

          gsap.ticker.add(tick);

          // 2b. GSAP ScrollTrigger horizontal scrub paired with the Lenis marquee
          gsap.fromTo(
            '[data-anim="marquee-scroll-shift"]',
            { x: isDesktop ? 48 : 20 },
            {
              x: isDesktop ? -160 : -72,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.5,
                invalidateOnRefresh: true
              }
            }
          );

          // 3. Subtle scroll-linked parallax/exit handoff
          gsap.to('[data-anim="cat-stage"]', {
            y: isDesktop ? -22 : -10,
            autoAlpha: 0.25,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: true
            }
          });

          return () => {
            gsap.ticker.remove(tick);
          };
        },
        sectionRef
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const handleSlowDown = () => {
    hoverFactorRef.current = 0.25;
  };

  const handleResumeSpeed = () => {
    hoverFactorRef.current = 1;
  };

  return (
    <section
      ref={sectionRef}
      id="categories"
      data-section="categories"
      className="landing-scene relative bg-[var(--color-key-face)] border-b border-[var(--color-rule)] overflow-hidden"
    >
      <DarkModeSideRays origin="top-right" />
      <div
        data-anim="cat-stage"
        className="relative z-10 max-w-7xl w-full mx-auto px-4 md:px-8 flex flex-col gap-6 md:gap-8 will-change-transform"
      >
        <div className="flex flex-col gap-2 max-w-2xl">
          <span
            data-anim="cat-header-item"
            className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-accent)] uppercase"
          >
            EVENT CATEGORIES
          </span>
          <h2
            data-anim="cat-header-item"
            className="font-[family-name:var(--font-display)] text-[28px] leading-[32px] md:text-[44px] md:leading-[48px] tracking-[-0.02em] font-bold text-[var(--color-ink)]"
          >
            Every campus discipline, indexed in one directory.
          </h2>
          <p
            data-anim="cat-header-item"
            className="text-[15px] md:text-[17px] leading-[24px] text-[var(--color-ink-2)]"
          >
            Jump straight into hackathons, workshops, cultural nights, sports,
            and academic seminars.
          </p>
        </div>

        <div
          data-anim="marquee-wrap"
          className="overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] motion-reduce:[mask-image:none]"
          onMouseEnter={handleSlowDown}
          onMouseLeave={handleResumeSpeed}
        >
          <div data-anim="marquee-scroll-shift" className="will-change-transform">
            <div
              data-anim="marquee-track"
              className="flex items-center w-max motion-reduce:w-full motion-reduce:flex-wrap will-change-transform"
            >
            {/* Primary track */}
            <div className="flex items-center gap-2.5 pr-2.5 shrink-0 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:pr-0">
              {EVENT_CATEGORIES.map((category, index) => (
                <Link
                  key={category}
                  href={`/events?category=${encodeURIComponent(category)}`}
                  className={`chamfer-sm shrink-0 px-4 md:px-6 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                    index === 0
                      ? 'bg-[var(--cobalt-600)] text-white hover:bg-[var(--cobalt-700)]'
                      : 'bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)] hover:border-[var(--cobalt-500)]'
                  }`}
                >
                  {category}
                </Link>
              ))}
            </div>

            {/* Duplicate track for seamless -50% loop */}
            <div
              aria-hidden="true"
              className="landing-marquee-clone flex items-center gap-2.5 pr-2.5 shrink-0"
            >
              {EVENT_CATEGORIES.map((category, index) => (
                <Link
                  key={`clone-${category}`}
                  tabIndex={-1}
                  href={`/events?category=${encodeURIComponent(category)}`}
                  className={`chamfer-sm shrink-0 px-4 md:px-6 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                    index === 0
                      ? 'bg-[var(--cobalt-600)] text-white hover:bg-[var(--cobalt-700)]'
                      : 'bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)] hover:border-[var(--cobalt-500)]'
                  }`}
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
