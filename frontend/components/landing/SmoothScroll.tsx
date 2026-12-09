'use client';

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  initClearpathBatchReveals,
  initReducedMotionFades
} from '@/components/landing/animations';

interface LandingLenisContextValue {
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
  getVelocity: () => number;
  stop: () => void;
  start: () => void;
}

const LandingLenisContext = createContext<LandingLenisContextValue>({
  scrollTo: () => {},
  getVelocity: () => 0,
  stop: () => {},
  start: () => {}
});

export function useLandingLenis() {
  return useContext(LandingLenisContext);
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [debugStatus, setDebugStatus] = useState<{
    lenisOk: boolean;
    gsapOk: boolean;
    stCount: number;
    reducedMotion: boolean;
  } | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let tickerUpdate: ((time: number) => void) | null = null;
    let resizeTimer: number | null = null;

    const publishDebugStatus = () => {
      if (process.env.NODE_ENV !== 'development') return;
      const stCount = ScrollTrigger.getAll().length;
      const status = {
        lenisOk: Boolean(lenisRef.current),
        gsapOk: Boolean(gsap && ScrollTrigger),
        stCount,
        reducedMotion: mediaQuery.matches
      };
      setDebugStatus(status);
      console.log(
        `[CampusLoop Scroll] Lenis ${status.lenisOk ? '✓' : '✗'} | GSAP ${status.gsapOk ? '✓' : '✗'} | ScrollTrigger: ${status.stCount} | reduced-motion: ${status.reducedMotion ? 'on' : 'off'}`
      );
    };

    const refreshTriggers = () => {
      ScrollTrigger.refresh();
      publishDebugStatus();
    };

    const teardown = () => {
      if (tickerUpdate) {
        gsap.ticker.remove(tickerUpdate);
        tickerUpdate = null;
      }
      if (lenisRef.current) {
        lenisRef.current.off('scroll', ScrollTrigger.update);
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };

    const setup = () => {
      teardown();
      if (mediaQuery.matches) {
        const ctx = gsap.context(() => {});
        const cleanupFades = initReducedMotionFades();
        const rafId = requestAnimationFrame(refreshTriggers);
        return () => {
          cancelAnimationFrame(rafId);
          cleanupFades();
          ctx.revert();
        };
      }

      const lenis = new Lenis({
        autoRaf: false,
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        wheelMultiplier: 1,
        smoothWheel: true,
        syncTouch: false,
        respectReducedMotion: true
      });

      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      tickerUpdate = (time: number) => {
        lenis.raf(time * 1000);
      };

      gsap.ticker.add(tickerUpdate);
      gsap.ticker.lagSmoothing(0);

      // Cache scene top positions on ScrollTrigger refresh so snapTo does zero DOM reads
      let cachedProgresses: number[] = [];
      const computeScenes = () => {
        const maxScroll = ScrollTrigger.maxScroll(window);
        if (maxScroll <= 0) {
          cachedProgresses = [];
          return;
        }
        const scenes = Array.from(
          document.querySelectorAll<HTMLElement>('.landing-scene')
        );
        cachedProgresses = scenes.map(el => {
          const target = el.parentElement?.classList.contains('pin-spacer')
            ? el.parentElement
            : el;
          const top = target.getBoundingClientRect().top + window.scrollY;
          return Math.min(1, Math.max(0, top / maxScroll));
        });
      };

      ScrollTrigger.addEventListener('refresh', computeScenes);

      let snapTrigger: ScrollTrigger | null = null;
      const ctx = gsap.context(() => {
        snapTrigger = ScrollTrigger.create({
          id: 'landing-scene-snap',
          start: 0,
          end: 'max',
          refreshPriority: -10,
          snap: {
            snapTo: (progress: number) => {
              const maxScroll = ScrollTrigger.maxScroll(window);
              if (maxScroll <= 0 || !cachedProgresses.length) return progress;
              const currentY = progress * maxScroll;

              // Allow free-scroll inside any active pinned ScrollTrigger
              const pinned = ScrollTrigger.getAll().filter(
                st => st.vars.id !== 'landing-scene-snap' && Boolean(st.pin)
              );
              for (const st of pinned) {
                if (currentY > st.start + 12 && currentY < st.end - 12) {
                  return progress;
                }
              }

              let closest = cachedProgresses[0];
              let minDiff = Math.abs(progress - closest);
              for (const p of cachedProgresses) {
                const diff = Math.abs(progress - p);
                if (diff < minDiff) {
                  minDiff = diff;
                  closest = p;
                }
              }
              return closest;
            },
            duration: { min: 0.25, max: 0.55 },
            delay: 0.12,
            ease: 'power2.out'
          }
        });
      });

      const cleanupBatch = initClearpathBatchReveals();
      const rafId = requestAnimationFrame(refreshTriggers);

      return () => {
        cancelAnimationFrame(rafId);
        cleanupBatch();
        ScrollTrigger.removeEventListener('refresh', computeScenes);
        snapTrigger?.kill();
        ctx.revert();
      };
    };

    let cleanupSetup: (() => void) | undefined;
    const runSetup = () => {
      if (cleanupSetup) cleanupSetup();
      cleanupSetup = setup();
    };

    runSetup();
    mediaQuery.addEventListener('change', runSetup);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshTriggers).catch(() => {});
    }
    const handleResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refreshTriggers, 140);
    };
    window.addEventListener('load', refreshTriggers);
    window.addEventListener('resize', handleResize);

    return () => {
      mediaQuery.removeEventListener('change', runSetup);
      window.removeEventListener('load', refreshTriggers);
      window.removeEventListener('resize', handleResize);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      if (cleanupSetup) cleanupSetup();
      teardown();
    };
  }, []);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, offset = -84) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset, duration: 1.1 });
        return;
      }
      if (typeof target === 'string') {
        const el = document.querySelector(target);
        if (el) {
          el.scrollIntoView({ behavior: 'auto' });
        }
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' });
      } else {
        target.scrollIntoView({ behavior: 'auto' });
      }
    },
    []
  );

  const getVelocity = useCallback(() => {
    return lenisRef.current?.velocity ?? 0;
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  return (
    <LandingLenisContext.Provider value={{ scrollTo, getVelocity, stop, start }}>
      {children}
      {process.env.NODE_ENV === 'development' && debugStatus ? (
        <div
          data-anim="dev-debug-badge"
          className={`fixed bottom-3 left-3 z-50 rounded-full border px-3 py-1 font-[family-name:var(--font-outlier)] text-[11px] shadow-lg backdrop-blur-md pointer-events-none select-none ${
            debugStatus.lenisOk && debugStatus.gsapOk && !debugStatus.reducedMotion
              ? 'border-emerald-500/40 bg-[#0B0F1A]/90 text-emerald-300'
              : 'border-amber-400/50 bg-[#0B0F1A]/95 text-amber-300'
          }`}
        >
          {`Lenis ${debugStatus.lenisOk ? '✓' : '✗'} | GSAP ${debugStatus.gsapOk ? '✓' : '✗'} | ScrollTrigger: ${debugStatus.stCount} | reduced-motion: ${debugStatus.reducedMotion ? 'on' : 'off'}`}
        </div>
      ) : null}
    </LandingLenisContext.Provider>
  );
}
