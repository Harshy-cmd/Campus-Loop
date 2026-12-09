'use client';

import { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

const LEFT_FAQS = [
  {
    id: 'faq-1',
    q: 'Who can register for events?',
    a: 'Any student with a verified university account and valid USN can browse open events and register in one click.'
  },
  {
    id: 'faq-2',
    q: 'How are organizer accounts created?',
    a: 'University Administrators provision and verify organizer accounts for recognized clubs, departments, and faculty coordinators.'
  },
  {
    id: 'faq-3',
    q: 'Can seats ever overbook?',
    a: 'No. Every registration executes inside an atomic database lock that checks remaining capacity before committing a seat.'
  }
];

const RIGHT_FAQS = [
  {
    id: 'faq-4',
    q: 'How is attendance verified?',
    a: 'Organizers mark each registrant Present or Absent live during the event, creating a timestamped record tied to their USN.'
  },
  {
    id: 'faq-5',
    q: 'How does event approval work?',
    a: 'Organizers submit event drafts with venue and capacity details; Administrators review, approve, and optionally feature them campus-wide.'
  },
  {
    id: 'faq-6',
    q: 'Can roster and attendance data be exported?',
    a: 'Yes. Organizers and Administrators can export complete rosters with USNs, registration timestamps, and Present/Absent status as CSV.'
  }
];

function FaqCard({
  id,
  q,
  a,
  isOpen,
  onToggle
}: {
  id: string;
  q: string;
  a: string;
  isOpen: boolean;
  onToggle: (id: string) => void;
}) {
  const itemRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = itemRef.current;
      if (!el) return;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const icon = el.querySelector<HTMLElement>('[data-anim="faq-chevron"]');
      const content = el.querySelector<HTMLElement>('[data-anim="faq-content"]');

      if (icon) {
        gsap.to(icon, {
          rotation: isOpen ? 180 : 0,
          duration: reduceMotion ? 0 : 0.24,
          ease: 'power2.out'
        });
      }

      if (content && isOpen && !reduceMotion) {
        gsap.fromTo(
          content,
          { opacity: 0, y: -6 },
          { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', overwrite: 'auto' }
        );
      }
    },
    { scope: itemRef, dependencies: [isOpen] }
  );

  const panelId = `${id}-panel`;

  return (
    <div
      ref={itemRef}
      data-anim="faq-item"
      className="bg-[var(--color-key-face)] border border-[var(--color-rule)] rounded-[var(--radius-input)] p-4 md:p-4.5"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => onToggle(id)}
        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer font-[family-name:var(--font-display)] text-base md:text-[17px] leading-snug font-semibold text-[var(--color-ink)]"
      >
        <span>{q}</span>
        <ChevronDown
          data-anim="faq-chevron"
          className="h-5 w-5 shrink-0 text-[var(--color-accent)] will-change-transform"
          aria-hidden="true"
        />
      </button>

      <div
        id={panelId}
        hidden={!isOpen}
        className={isOpen ? 'block' : 'hidden'}
      >
        <div
          data-anim="faq-content"
          className="pt-4 mt-4 border-t border-[var(--color-rule)]"
        >
          <p className="text-[14px] md:text-[15px] leading-[22px] md:leading-[24px] text-[var(--color-ink-2)]">
            {a}
          </p>
        </div>
      </div>
    </div>
  );
}

export function LandingFAQ() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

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

          gsap.from('[data-anim="faq-item"]', {
            y: isDesktop ? 20 : 14,
            opacity: 0,
            stagger: 0.06,
            duration: 0.5,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: isDesktop ? 'top 80%' : 'top 85%',
              once: true
            }
          });
        },
        sectionRef
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const toggleItem = (id: string) => {
    setOpenIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      ref={sectionRef}
      id="faq"
      data-section="faq"
      className="landing-scene bg-[var(--color-paper)] border-b border-[var(--color-rule)]"
    >
      <div className="max-w-6xl w-full mx-auto px-4 md:px-8 flex flex-col gap-5 md:gap-6">
        <div data-anim="reveal" className="flex flex-col gap-1">
          <span className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-accent)] uppercase">
            06 // FREQUENTLY ASKED
          </span>
          <h2 className="font-[family-name:var(--font-display)] text-[28px] leading-[32px] md:text-[38px] md:leading-[42px] tracking-[-0.02em] font-bold text-[var(--color-ink)]">
            Questions &amp; answers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-4 items-start">
          <div className="flex flex-col gap-4">
            {LEFT_FAQS.map(item => (
              <FaqCard
                key={item.id}
                id={item.id}
                q={item.q}
                a={item.a}
                isOpen={Boolean(openIds[item.id])}
                onToggle={toggleItem}
              />
            ))}
          </div>
          <div className="flex flex-col gap-4">
            {RIGHT_FAQS.map(item => (
              <FaqCard
                key={item.id}
                id={item.id}
                q={item.q}
                a={item.a}
                isOpen={Boolean(openIds[item.id])}
                onToggle={toggleItem}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
