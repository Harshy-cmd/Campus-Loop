'use client';

import { useRef } from 'react';
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  GraduationCap,
  ShieldCheck
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DarkModeSideRays } from '@/components/landing/SideRays';

const ROLES = [
  {
    id: 'students',
    eyebrow: 'ROLE · STUDENTS',
    title: 'Students',
    Icon: GraduationCap,
    darkCard: false,
    highlightedBorder: false,
    offsetClass: '',
    zClass: 'z-10',
    bullets: [
      'Browse and filter campus events',
      'One-click atomic registration',
      'Real-time notification center',
      'Verified attendance history'
    ]
  },
  {
    id: 'organizers',
    eyebrow: 'ROLE · ORGANIZERS',
    title: 'Organizers',
    Icon: CalendarCheck2,
    darkCard: false,
    highlightedBorder: true,
    offsetClass: 'md:translate-x-3 lg:translate-x-0',
    zClass: 'z-20',
    bullets: [
      'Create events with banners & schedules',
      'Approve registrants & live check-in',
      'One-click CSV roster export',
      'Broadcast announcements to attendees'
    ]
  },
  {
    id: 'admins',
    eyebrow: 'ROLE · ADMINISTRATORS',
    title: 'Administrators',
    Icon: ShieldCheck,
    darkCard: true,
    highlightedBorder: false,
    offsetClass: 'md:translate-x-6 lg:translate-x-0',
    zClass: 'z-30',
    bullets: [
      'Moderate & feature campus events',
      'Provision verified organizer accounts',
      'Institution-wide platform analytics',
      'Auditable semester attendance logs'
    ]
  }
];

export function LandingRoleCards() {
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
          const cards = gsap.utils.toArray<HTMLElement>(
            '[data-anim="role-card"]',
            section
          );
          const pinTarget = section.querySelector<HTMLElement>(
            '[data-anim="roles-pin"]'
          );

          if (reduceMotion) {
            return;
          }

          if (!isDesktop) {
            cards.forEach(card => {
              gsap.from(card, {
                y: 22,
                opacity: 0,
                duration: 0.55,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 86%',
                  once: true
                }
              });
            });
            return;
          }

          if (!pinTarget || cards.length < 3) return;

          const [card1, card2, card3] = cards;

          gsap.set(card1, { y: 0, scale: 1, autoAlpha: 1, transformOrigin: 'top center' });
          gsap.set(card2, { y: 90, scale: 0.98, autoAlpha: 0, transformOrigin: 'top center' });
          gsap.set(card3, { y: 120, scale: 0.98, autoAlpha: 0, transformOrigin: 'top center' });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: '+=1050',
              pin: true,
              pinSpacing: true,
              scrub: 0.4,
              anticipatePin: 1,
              invalidateOnRefresh: true
            }
          });

          // Card 2 arrives, Card 1 recedes slightly into deck
          tl.to(
            card1,
            { scale: 0.96, y: -6, opacity: 0.85, ease: 'power2.out', duration: 0.4 },
            0.08
          )
            .to(
              card2,
              { y: 12, scale: 1, autoAlpha: 1, ease: 'power2.out', duration: 0.4 },
              0.08
            )
            // Card 3 arrives, Cards 1 & 2 tuck cleanly behind
            .to(
              card1,
              { scale: 0.92, y: -12, opacity: 0.6, ease: 'power2.out', duration: 0.4 },
              0.54
            )
            .to(
              card2,
              { scale: 0.96, y: 2, opacity: 0.88, ease: 'power2.out', duration: 0.4 },
              0.54
            )
            .to(
              card3,
              { y: 18, scale: 1, autoAlpha: 1, ease: 'power2.out', duration: 0.4 },
              0.54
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
      id="roles"
      data-section="roles"
      className="landing-scene relative overflow-hidden bg-[var(--color-paper)] bg-dot-grid border-b border-[var(--color-rule)]"
    >
      <DarkModeSideRays origin="top-left" />
      <div
        data-anim="roles-pin"
        className="relative z-10 max-w-5xl w-full mx-auto px-4 md:px-8 flex flex-col gap-4 md:gap-6"
      >
        <div data-anim="reveal" className="flex flex-col gap-1.5 max-w-2xl">
          <span className="font-[family-name:var(--font-outlier)] text-xs font-medium tracking-[0.04em] text-[var(--color-accent)] uppercase">
            02 // THREE ROLE-BASED PORTALS
          </span>
          <h2 className="font-[family-name:var(--font-display)] text-[26px] leading-[30px] md:text-[38px] md:leading-[42px] lg:text-[44px] lg:leading-[48px] tracking-[-0.02em] font-bold text-[var(--color-ink)]">
            Purpose-built interfaces for every campus stakeholder.
          </h2>
        </div>

        <div data-anim="role-deck" className="landing-role-deck">
          {ROLES.map(role => {
            const Icon = role.Icon;
            return (
              <article
                key={role.id}
                data-anim="role-card"
                className={`landing-role-card chamfer-card p-4 md:p-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-center border will-change-transform ${
                  role.zClass
                } ${role.offsetClass} ${
                  role.darkCard
                    ? 'landing-dark-surface !bg-[#111726] text-[#F1F5F9] shadow-2xl'
                    : role.highlightedBorder
                      ? 'bg-[var(--color-key-face)] border-[var(--cobalt-600)] dark:border-[var(--cobalt-500)] shadow-lg'
                      : 'bg-[var(--color-key-face)] border-[var(--color-rule)] shadow-md'
                }`}
              >
                <div className="md:col-span-5 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-[var(--radius-input)] ${
                        role.darkCard
                          ? 'bg-[#161E30] border border-[#26324B] text-[#22D3EE]'
                          : role.highlightedBorder
                            ? 'bg-[var(--cobalt-600)] text-white'
                            : 'bg-[var(--cobalt-100)] dark:bg-[#002D6F] text-[var(--cobalt-900)] dark:text-[#D9E2FF]'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span
                      className={`chamfer-sm px-2.5 py-1 font-[family-name:var(--font-outlier)] text-xs border ${
                        role.darkCard
                          ? 'bg-[#161E30] border-[#26324B] text-[#22D3EE]'
                          : 'bg-[var(--color-accent-wash)] border-[var(--color-rule)] text-[var(--color-accent)]'
                      }`}
                    >
                      {role.eyebrow}
                    </span>
                  </div>

                  <h3
                    className={`font-[family-name:var(--font-display)] text-2xl md:text-4xl font-bold ${
                      role.darkCard ? 'text-[#F1F5F9]' : 'text-[var(--color-ink)]'
                    }`}
                  >
                    {role.title}
                  </h3>

                  <a
                    href="#portals"
                    className={`inline-flex items-center gap-1 text-sm font-semibold hover:underline pt-1 ${
                      role.darkCard
                        ? 'text-[var(--cobalt-300)]'
                        : 'text-[var(--color-accent)]'
                    }`}
                  >
                    <span>Learn more</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                <ul
                  className={`md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 text-[15px] leading-[24px] ${
                    role.darkCard ? 'text-[#F1F5F9]' : 'text-[var(--color-ink)]'
                  }`}
                >
                  {role.bullets.map(bullet => (
                    <li key={bullet} className="flex items-start gap-2">
                      <Check
                        className={`h-[18px] w-[18px] mt-0.5 shrink-0 ${
                          role.darkCard
                            ? 'text-[#22D3EE]'
                            : 'text-[var(--color-accent)] dark:text-[#22D3EE]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
