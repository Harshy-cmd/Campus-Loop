'use client';

import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useRef, useState, useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useLandingLenis } from '@/components/landing/SmoothScroll';

const NAV_LINKS = [
  { href: '#categories', label: 'Events' },
  { href: '#portals', label: 'Portals' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#philosophy', label: 'About' },
] as const;

export function LandingNavbar() {
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const { scrollTo } = useLandingLenis();
  const [scrolled, setScrolled] = useState(false);
  const [afterHero, setAfterHero] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('');
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === 'dark';

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger, useGSAP);

      const header = headerRef.current;
      const nav = navRef.current;
      if (!header || !nav) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          all: 'all',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions ?? {};

          // Active link tracking per scene (works even under reduced motion; low priority so pinned scenes measure first)
          NAV_LINKS.forEach(({ href }) => {
            const target = document.querySelector(href);
            if (!target) return;
            ScrollTrigger.create({
              trigger: target,
              start: 'top 55%',
              end: 'bottom 45%',
              refreshPriority: -2,
              invalidateOnRefresh: true,
              onToggle: (self) => {
                if (self.isActive) setActiveHref(href);
              },
            });
          });

          const heroEl = document.querySelector('#hero');
          if (heroEl) {
            ScrollTrigger.create({
              trigger: heroEl,
              start: 'top top',
              end: 'bottom 55%',
              refreshPriority: -2,
              invalidateOnRefresh: true,
              onToggle: (self) => {
                if (self.isActive) setActiveHref('');
              },
            });

            ScrollTrigger.create({
              trigger: heroEl,
              start: 'bottom 90px',
              end: 'max',
              refreshPriority: -2,
              invalidateOnRefresh: true,
              onEnter: () => setAfterHero(true),
              onLeaveBack: () => setAfterHero(false),
            });
          }

          if (reduceMotion) return;

          // 1. Slide-in on load
          const introTl = gsap.timeline({
            defaults: { ease: 'power3.out' },
          });

          introTl
            .from(nav, {
              y: -26,
              autoAlpha: 0,
              duration: 0.6,
            })
            .from(
              '[data-anim="nav-item"]',
              {
                y: -8,
                autoAlpha: 0,
                stagger: 0.045,
                duration: 0.4,
              },
              '-=0.35'
            );

          // 2. Shrink & blur past 44px + hide on scroll down / show on scroll up
          let isHidden = false;
          ScrollTrigger.create({
            start: 44,
            end: 'max',
            onEnter: () => {
              setScrolled(true);
              gsap.to(nav, {
                scaleX: 0.965,
                scaleY: 0.94,
                duration: 0.28,
                ease: 'power2.out',
                overwrite: 'auto',
              });
            },
            onLeaveBack: () => {
              setScrolled(false);
              if (isHidden) {
                isHidden = false;
                gsap.to(header, {
                  yPercent: 0,
                  autoAlpha: 1,
                  duration: 0.24,
                  ease: 'power2.out',
                  overwrite: 'auto',
                });
              }
              gsap.to(nav, {
                scaleX: 1,
                scaleY: 1,
                duration: 0.28,
                ease: 'power2.out',
                overwrite: 'auto',
              });
            },
            onUpdate: (self) => {
              const pastThreshold = self.scroll() > 140;
              if (self.direction === 1 && pastThreshold && !isHidden) {
                isHidden = true;
                gsap.to(header, {
                  yPercent: -125,
                  autoAlpha: 0,
                  duration: 0.26,
                  ease: 'power2.out',
                  overwrite: 'auto',
                });
              } else if (self.direction === -1 && isHidden) {
                isHidden = false;
                gsap.to(header, {
                  yPercent: 0,
                  autoAlpha: 1,
                  duration: 0.26,
                  ease: 'power2.out',
                  overwrite: 'auto',
                });
              }
            },
          });
        },
        headerRef
      );

      return () => mm.revert();
    },
    { scope: headerRef }
  );

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollTo(href, -84);
  };

  return (
    <header
      ref={headerRef}
      data-section="navbar"
      className="fixed top-3 md:top-4 inset-x-0 z-50 px-4 md:px-8 pointer-events-none"
    >
      <nav
        ref={navRef}
        data-anim="nav-pill"
        aria-label="Primary navigation"
        className={`landing-nav-pill pointer-events-auto max-w-6xl mx-auto rounded-full bg-[#111726]/95 border border-[#26324B] px-4 md:px-6 py-2 flex items-center justify-between gap-4 md:gap-6 shadow-lg backdrop-blur-md will-change-transform ${
          scrolled ? 'landing-nav-scrolled' : ''
        } ${afterHero ? 'landing-nav-after-hero' : ''}`}
      >
        <a
          href="#hero"
          data-anim="nav-item"
          onClick={(e) => handleAnchor(e, '#hero')}
          className="flex items-center gap-2 text-[#F1F5F9] shrink-0"
        >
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
          <span className="font-[family-name:var(--font-display)] text-lg md:text-xl font-semibold tracking-tight text-[#F1F5F9]">
            CampusLoop
          </span>
        </a>

        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = activeHref === href;
            return (
              <a
                key={href}
                href={href}
                data-anim="nav-item"
                data-active={isActive ? 'true' : 'false'}
                onClick={(e) => handleAnchor(e, href)}
                className={`relative text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-[#22D3EE]'
                    : 'text-[#C0C6DB] hover:text-[#F1F5F9]'
                }`}
              >
                {label}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-[#22D3EE] transition-transform duration-200 origin-center ${
                    isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-anim="nav-item"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label="Toggle color theme"
            className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full border border-[#26324B] bg-[#0B0F1A] text-[#F1F5F9] hover:border-[var(--cobalt-300)] transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/login"
            data-anim="nav-item"
            className="hidden sm:inline-flex px-4 py-2 rounded-full text-[#F1F5F9] text-sm font-semibold hover:bg-[#1E283D] transition-colors whitespace-nowrap"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            data-anim="nav-item"
            className="px-4 md:px-6 py-1.5 md:py-2 rounded-full bg-[var(--cobalt-600)] text-white text-xs md:text-sm font-semibold hover:bg-[var(--cobalt-700)] transition-colors whitespace-nowrap"
          >
            Get started
          </Link>
        </div>
      </nav>
    </header>
  );
}
