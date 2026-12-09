'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Shared ClearPath-style scroll animation helpers for the CampusLoop landing page.
 * All animations restrict mutations to transform and opacity.
 */
export function initClearpathBatchReveals(root: HTMLElement | Document = document) {
  gsap.registerPlugin(ScrollTrigger);

  const targets = gsap.utils.toArray<HTMLElement>(
    '[data-anim="reveal"], [data-anim="batch-card"]',
    root
  );
  if (!targets.length) return () => {};

  gsap.set(targets, { y: 36, autoAlpha: 0 });

  const triggers = ScrollTrigger.batch(targets, {
    start: 'top 86%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        y: 0,
        autoAlpha: 1,
        stagger: 0.085,
        duration: 0.65,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    },
  });

  return () => {
    triggers.forEach((st) => st.kill());
    gsap.set(targets, { clearProps: 'transform,opacity,visibility' });
  };
}

/**
 * Gentle opacity-only fade fallback when prefers-reduced-motion: reduce is active.
 * Never pins or translates elements; ensures all sections remain visible and accessible.
 */
export function initReducedMotionFades(root: HTMLElement | Document = document) {
  gsap.registerPlugin(ScrollTrigger);

  const targets = gsap.utils.toArray<HTMLElement>(
    '[data-anim="reveal"], [data-anim="batch-card"]',
    root
  );
  if (!targets.length) return () => {};

  const triggers = ScrollTrigger.batch(targets, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => {
      gsap.fromTo(
        batch,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          duration: 0.35,
          stagger: 0.04,
          ease: 'power1.out',
          overwrite: 'auto',
        }
      );
    },
  });

  return () => {
    triggers.forEach((st) => st.kill());
    gsap.set(targets, { clearProps: 'opacity,visibility' });
  };
}
