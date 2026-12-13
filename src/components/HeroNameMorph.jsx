import { useEffect, useRef } from 'react';
import { useLenis } from 'lenis/react';

export default function HeroNameMorph({ profile }) {
  const morphRef = useRef(null);
  const metricsRef = useRef(null);
  const scrollRef = useRef(0);

  const applyScroll = scroll => {
    scrollRef.current = scroll;
    const morphEl = morphRef.current;
    const targetEl = document.getElementById('nav-brand-target');
    if (!morphEl) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      morphEl.style.opacity = '0';
      if (targetEl) targetEl.style.opacity = '1';
      return;
    }

    const m = metricsRef.current;
    if (!m) return;

    const vh = Math.max(1, window.innerHeight);
    const p = Math.min(1, Math.max(0, scroll / (vh * 0.45)));

    if (p >= 0.99) {
      morphEl.style.opacity = '0';
      if (targetEl) targetEl.style.opacity = '1';
      return;
    }

    // Smooth cubic ease for glide and scale
    const ease = p * p * (3 - 2 * p);
    const targetScale = m.targetW / Math.max(1, m.originW);
    const scale = 1 + (targetScale - 1) * ease;
    const targetCenterY =
      m.targetY + (m.targetH - m.originH * targetScale) / 2;

    const x = m.originX + (m.targetX - m.originX) * ease;
    const y = m.originY + (targetCenterY - m.originY) * ease;

    morphEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    morphEl.style.opacity = '1';
    if (targetEl) targetEl.style.opacity = '0';
  };

  const lenis = useLenis(({ scroll }) => {
    applyScroll(scroll);
  }, []);

  useEffect(() => {
    if (!profile) return undefined;

    let active = true;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const measure = () => {
      if (!active) return;
      const originEl = document.getElementById('hero-name-origin');
      const targetEl = document.getElementById('nav-brand-target');
      if (!originEl || !targetEl) return;

      const currentScroll = lenis?.scroll ?? window.scrollY ?? 0;
      const originRect = originEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      metricsRef.current = {
        originX: originRect.left,
        originY: originRect.top + currentScroll,
        originW: originRect.width,
        originH: originRect.height,
        targetX: targetRect.left,
        targetY: targetRect.top,
        targetW: targetRect.width,
        targetH: targetRect.height,
      };

      applyScroll(currentScroll);
    };

    const rafId = requestAnimationFrame(measure);
    document.fonts?.ready.then(measure);

    const resizeObserver = new ResizeObserver(measure);
    const originEl = document.getElementById('hero-name-origin');
    const targetEl = document.getElementById('nav-brand-target');
    if (originEl) resizeObserver.observe(originEl);
    if (targetEl) resizeObserver.observe(targetEl);

    const onScrollFallback = () => {
      applyScroll(lenis?.scroll ?? window.scrollY ?? 0);
    };

    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('scroll', onScrollFallback, { passive: true });
    mq.addEventListener('change', measure);

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScrollFallback);
      mq.removeEventListener('change', measure);
    };
  }, [profile, lenis]);

  if (!profile) return null;

  const displayName = (profile.name ?? 'AMIT KUMAR').toUpperCase();

  return (
    <div
      ref={morphRef}
      aria-hidden="true"
      className="font-display pointer-events-none fixed top-0 left-0 z-40 origin-top-left text-[1.5rem] leading-none font-extrabold tracking-[0.18em] whitespace-nowrap text-[var(--theme-ink)] uppercase opacity-0 select-none will-change-transform sm:text-[2.25rem] md:text-[2.7rem]"
    >
      {displayName}
    </div>
  );
}
