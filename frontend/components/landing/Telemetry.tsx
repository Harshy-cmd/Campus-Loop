'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import api from '@/lib/api';
import LightRays from '@/components/landing/LightRays';

const FALLBACK_STATS = {
  eventsListed: 142,
  students: 18490,
  registrations: 46820,
  utilization: 91.4
};

function formatMetric(value: number, decimals: number, suffix: string) {
  if (decimals > 0) {
    return `${value.toFixed(decimals)}${suffix}`;
  }
  return `${Math.round(value).toLocaleString('en-US')}${suffix}`;
}

export function LandingTelemetry() {
  const sectionRef = useRef<HTMLElement>(null);
  const hasAnimatedRef = useRef(false);
  const [liveData, setLiveData] = useState<{
    eventsListed: number;
    students: number;
    registrations: number;
    utilization: number;
    isLive: boolean;
  }>({
    ...FALLBACK_STATS,
    isLive: false
  });
  const liveDataRef = useRef(liveData);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [statRes, evRes] = await Promise.all([
          api.get('/analytics/public'),
          api.get('/events', { params: { limit: 25 } })
        ]);
        if (!active) return;

        const stats = statRes.data?.data;
        const events = evRes.data?.data?.events || [];

        const totalCap = events.reduce(
          (sum: number, ev: { capacity?: number }) => sum + (ev.capacity || 0),
          0
        );
        const totalReg = events.reduce(
          (sum: number, ev: { registeredCount?: number }) =>
            sum + (ev.registeredCount || 0),
          0
        );
        const utilization =
          totalCap > 0
            ? Number(((totalReg / totalCap) * 100).toFixed(1))
            : FALLBACK_STATS.utilization;

        if (stats) {
          const nextData = {
            eventsListed: stats.totalEvents || events.length || FALLBACK_STATS.eventsListed,
            students: stats.totalStudents ?? FALLBACK_STATS.students,
            registrations: stats.totalRegistrations ?? FALLBACK_STATS.registrations,
            utilization,
            isLive: true
          };
          liveDataRef.current = nextData;
          setLiveData(nextData);
        }
      } catch {
        // Keep illustrative fallback values when backend is offline
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const metrics = useMemo(
    () => [
      {
        label: 'EVENTS LISTED',
        value: formatMetric(liveData.eventsListed, 0, ''),
        target: liveData.eventsListed,
        suffix: '',
        decimals: 0
      },
      {
        label: 'REGISTERED STUDENTS',
        value: formatMetric(liveData.students, 0, ''),
        target: liveData.students,
        suffix: '',
        decimals: 0
      },
      {
        label: 'TOTAL REGISTRATIONS',
        value: formatMetric(liveData.registrations, 0, ''),
        target: liveData.registrations,
        suffix: '',
        decimals: 0
      },
      {
        label: 'SEAT UTILIZATION',
        value: formatMetric(liveData.utilization, 1, '%'),
        target: liveData.utilization,
        suffix: '%',
        decimals: 1
      }
    ],
    [liveData]
  );

  const circumference = 465;
  const targetDashoffset = Number(
    (circumference - (Math.min(100, Math.max(0, liveData.utilization)) / 100) * circumference).toFixed(1)
  );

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

          const cards = gsap.utils.toArray<HTMLElement>(
            '[data-anim="telemetry-card"]',
            section
          );
          const counters = gsap.utils.toArray<HTMLElement>(
            '[data-anim="counter"]',
            section
          );
          const gaugeArc = section.querySelector<SVGCircleElement>(
            '[data-anim="gauge-arc"]'
          );

          const runCountersAndGauge = () => {
            hasAnimatedRef.current = true;
            const current = liveDataRef.current;
            const targets = [
              current.eventsListed,
              current.students,
              current.registrations,
              current.utilization,
              current.utilization
            ];

            counters.forEach((el, idx) => {
              const target = targets[idx] ?? Number(el.dataset.target ?? '0');
              const decimals = Number(el.dataset.decimals ?? '0');
              const suffix = el.dataset.suffix ?? '';
              const state = { val: 0 };

              el.textContent = formatMetric(0, decimals, suffix);

              gsap.to(state, {
                val: target,
                duration: 1.15,
                delay: 0.08,
                ease: 'power2.out',
                onUpdate: () => {
                  el.textContent = formatMetric(state.val, decimals, suffix);
                },
                onComplete: () => {
                  el.textContent = formatMetric(target, decimals, suffix);
                }
              });
            });

            if (gaugeArc) {
              const targetOffset = Number(
                (
                  circumference -
                  (Math.min(100, Math.max(0, current.utilization)) / 100) *
                    circumference
                ).toFixed(1)
              );
              gsap.fromTo(
                gaugeArc,
                { strokeDashoffset: circumference },
                {
                  strokeDashoffset: targetOffset,
                  duration: 1.2,
                  delay: 0.08,
                  ease: 'power3.out'
                }
              );
            }
          };

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: isDesktop ? 'top 70%' : 'top 80%',
              once: true,
              onEnter: runCountersAndGauge
            }
          });

          if (cards.length) {
            tl.from(
              cards,
              {
                y: 18,
                opacity: 0,
                stagger: 0.08,
                duration: 0.55,
                ease: 'power2.out'
              },
              0
            );
          }

          return () => {
            hasAnimatedRef.current = false;
          };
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
      id="telemetry"
      data-section="telemetry"
      className="landing-scene relative overflow-hidden landing-dark-band landing-dot-grid-dark border-b border-[#26324B]"
    >
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <LightRays
          raysOrigin="top-center"
          raysColor="#22D3EE"
          raysSpeed={1}
          lightSpread={0.7}
          rayLength={2.4}
          glow={0.55}
          haze={0.25}
          atmosphere={0.9}
          intensity={1.15}
          followMouse
          mouseInfluence={0.12}
          opacity={0.78}
        />
      </div>
      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 md:px-8 flex flex-col gap-6">
        <div
          data-anim="reveal"
          className="flex items-end justify-between gap-6"
        >
          <div className="flex flex-col gap-1.5">
            <span className="font-[family-name:var(--font-outlier)] text-xs font-medium text-[#22D3EE] uppercase">
              {liveData.isLive
                ? 'LIVE CAMPUS TELEMETRY · REAL-TIME DATABASE'
                : 'LIVE CAMPUS TELEMETRY · ILLUSTRATIVE SAMPLE'}
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-[28px] leading-[32px] md:text-[42px] md:leading-[46px] tracking-[-0.02em] font-bold text-[#F1F5F9]">
              University-scale throughput.
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-stretch">
          <div className="lg:col-span-8 grid grid-cols-2 gap-3 md:gap-5">
            {metrics.map(m => (
              <div
                key={m.label}
                data-anim="telemetry-card"
                className="chamfer-card landing-dark-surface border p-4 md:p-6 flex flex-col justify-between gap-2 will-change-transform"
              >
                <span className="font-[family-name:var(--font-outlier)] text-[11px] md:text-xs text-[#94A3B8] uppercase">
                  {m.label}
                </span>
                <span
                  data-anim="counter"
                  data-target={m.target}
                  data-suffix={m.suffix}
                  data-decimals={m.decimals}
                  className="font-[family-name:var(--font-outlier)] text-[28px] leading-[32px] md:text-[56px] md:leading-[60px] tracking-[-0.02em] font-bold text-[#22D3EE] tabular-nums"
                >
                  {m.value}
                </span>
              </div>
            ))}
          </div>

          <div
            data-anim="telemetry-card"
            className="lg:col-span-4 chamfer-card landing-dark-surface-subtle border p-6 md:p-8 flex flex-col items-center justify-center gap-4 will-change-transform"
          >
            <svg
              width="180"
              height="180"
              viewBox="0 0 180 180"
              aria-label={`${liveData.utilization} percent campus seat utilization`}
            >
              <circle
                cx="90"
                cy="90"
                r="74"
                fill="none"
                stroke="#1E293B"
                strokeWidth="12"
              />
              <circle
                data-anim="gauge-arc"
                data-circumference={circumference}
                data-dashoffset={targetDashoffset}
                cx="90"
                cy="90"
                r="74"
                fill="none"
                stroke="#22D3EE"
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={targetDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 90 90)"
              />
              <text
                data-anim="counter"
                data-target={liveData.utilization}
                data-suffix="%"
                data-decimals="1"
                x="90"
                y="96"
                textAnchor="middle"
                fill="#F1F5F9"
                fontFamily="var(--font-outlier), monospace"
                fontSize="30"
                fontWeight="700"
                className="tabular-nums"
              >
                {liveData.utilization.toFixed(1)}%
              </text>
            </svg>
            <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--cobalt-300)] uppercase text-center">
              AGGREGATE SEAT FILL RATE
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
