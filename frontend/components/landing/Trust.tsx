import { KeyRound, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { GridPulse } from '@/components/ui/grid-pulse';

const TRUST_CARDS = [
  {
    title: 'Role-based access control',
    desc: 'Strict server-enforced boundaries across Student, Organizer, and Admin endpoints.',
    Icon: UserCheck
  },
  {
    title: 'JWT sessions with rate-limited login',
    desc: 'Signed tokens paired with brute-force throttling on authentication routes.',
    Icon: KeyRound
  },
  {
    title: 'Input sanitization',
    desc: 'Schema-validated payloads and escaped rich fields prevent injection across event listings.',
    Icon: ShieldCheck
  },
  {
    title: 'Atomic data integrity',
    desc: 'Transactional seat counters ensure capacity is never exceeded under simultaneous load.',
    Icon: Lock
  }
];

export function LandingTrust() {
  return (
    <section
      id="trust"
      data-section="trust"
      className="landing-scene relative overflow-hidden bg-[var(--color-key-face)] border-b border-[var(--color-rule)]"
    >
      <GridPulse className="text-[var(--color-ink)]" />
      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 md:px-8 flex flex-col gap-6 md:gap-8">
        <div data-anim="reveal" className="flex flex-col gap-1.5">
          <span
            data-grid-avoid
            className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[var(--color-accent)] uppercase"
          >
            05 // SECURITY &amp; RELIABILITY
          </span>
          <h2
            data-grid-avoid
            className="font-[family-name:var(--font-display)] text-[28px] leading-[32px] md:text-[44px] md:leading-[48px] tracking-[-0.02em] font-bold text-[var(--color-ink)]"
          >
            Built for trust
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-6 items-stretch">
          {TRUST_CARDS.map(card => {
            const Icon = card.Icon;
            return (
              <article
                key={card.title}
                data-anim="reveal"
                className="chamfer-card bg-[var(--color-paper)] border border-[var(--color-rule)] p-5 md:p-6 flex flex-col gap-2.5 h-full"
              >
                <Icon
                  className="h-6 w-6 text-[var(--color-accent)] dark:text-[#22D3EE]"
                  aria-hidden="true"
                />
                <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">
                  {card.title}
                </h3>
                <p className="text-[13px] leading-[20px] text-[var(--color-ink-2)]">
                  {card.desc}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
