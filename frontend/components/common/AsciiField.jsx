'use client';

import { useEffect, useRef } from 'react';

const RAMP = ' .:-=+*#%@';

export default function AsciiField({ className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pointer = { x: -9999, y: -9999, active: false };
    let raf = 0;
    let lastDraw = 0;
    let visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = t => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;

      ctx.clearRect(0, 0, w, h);
      const cellW = 10;
      const cellH = 18;
      const cols = Math.ceil(w / cellW);
      const rows = Math.ceil(h / cellH);

      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.textBaseline = 'top';

      const isDark = document.documentElement.classList.contains('dark');

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cellW;
          const y = r * cellH;
          const wave =
            Math.sin(c * 0.14 + t * 0.8) * Math.cos(r * 0.22 - t * 0.5) +
            Math.sin((c + r) * 0.08 + t * 0.4) * 0.5;
          let intensity = (wave + 1.5) / 3;

          // Subtle rightward campus flow density
          const flowBias = (c / Math.max(1, cols)) * 0.35;
          intensity = Math.min(1, Math.max(0, intensity * 0.75 + flowBias));

          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 130) {
              intensity = Math.min(1, intensity + (1 - dist / 130) * 0.45);
            }
          }

          const idx = Math.min(RAMP.length - 1, Math.max(0, Math.floor(intensity * RAMP.length)));
          const ch = RAMP[idx];
          if (ch === ' ') continue;

          const alpha = isDark ? 0.12 + intensity * 0.26 : 0.08 + intensity * 0.24;
          ctx.fillStyle = isDark
            ? `rgba(118, 165, 255, ${alpha.toFixed(3)})`
            : `rgba(38, 92, 214, ${alpha.toFixed(3)})`;
          ctx.fillText(ch, x, y);
        }
      }
    };

    const tick = now => {
      if (!visible) {
        raf = 0;
        return;
      }
      if (now - lastDraw >= 33) {
        lastDraw = now;
        drawFrame(now / 1000);
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = e => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const onLeave = () => {
      pointer.active = false;
    };

    const observer = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !reduceMotion && !raf) {
        raf = requestAnimationFrame(tick);
      }
    });

    resize();
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);

    if (reduceMotion) {
      drawFrame(1.2);
    } else {
      raf = requestAnimationFrame(tick);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-auto absolute inset-0 h-full w-full ${className}`}
    />
  );
}
