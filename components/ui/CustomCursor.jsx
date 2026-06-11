'use client';

import { useEffect, useRef } from 'react';

const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, [data-cursor]';

/* Halo ring that trails the native cursor (never replaces it) and
   swells over interactive elements. Disabled on touch / reduced motion. */
const CustomCursor = () => {
  const ringRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ring = ringRef.current;
    if (!ring) return undefined;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let raf;

    const onMove = e => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        ring.style.opacity = '1';
        visible = true;
      }
      targetScale = e.target.closest?.(INTERACTIVE) ? 1.9 : 1;
    };
    const onLeave = () => {
      ring.style.opacity = '0';
      visible = false;
    };
    const onDown = () => {
      targetScale = 0.7;
    };
    const onUp = e => {
      targetScale = e.target.closest?.(INTERACTIVE) ? 1.9 : 1;
    };

    const loop = () => {
      x += (targetX - x) * 0.18;
      y += (targetY - y) * 0.18;
      scale += (targetScale - scale) * 0.2;
      ring.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return <div ref={ringRef} className="cursor-halo" style={{ opacity: 0 }} aria-hidden="true" />;
};

export default CustomCursor;
