import { useEffect, useRef } from 'react';

const HOVER_SELECTOR = 'a, button, [data-cursor="hover"]';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const desktopQuery = window.matchMedia('(min-width: 768px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!finePointer.matches || !desktopQuery.matches) return undefined;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let visible = false;
    let hovering = false;
    let rafId = 0;
    let lastTime = performance.now();

    const applyVisuals = () => {
      dot.style.opacity = visible ? '1' : '0';
      ring.style.opacity = visible ? '1' : '0';
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;

      const scale = hovering ? 1.5 : 1;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      ring.style.backgroundColor = hovering
        ? 'rgba(255, 116, 37, 0.12)'
        : 'transparent';
    };

    const tick = now => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const factor = reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 14);
      ringPos.x += (pos.x - ringPos.x) * factor;
      ringPos.y += (pos.y - ringPos.y) * factor;

      applyVisuals();

      if (
        visible &&
        (Math.abs(pos.x - ringPos.x) > 0.1 || Math.abs(pos.y - ringPos.y) > 0.1)
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        applyVisuals();
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId && visible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = e => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        visible = true;
        document.documentElement.dataset.customCursor = 'active';
      }
      hovering = Boolean(e.target?.closest?.(HOVER_SELECTOR));
      applyVisuals();
      ensureLoop();
    };

    const onPointerOver = e => {
      if (!visible) return;
      hovering = Boolean(e.target?.closest?.(HOVER_SELECTOR));
      applyVisuals();
    };

    const onPointerLeave = () => {
      visible = false;
      hovering = false;
      delete document.documentElement.dataset.customCursor;
      applyVisuals();
    };

    const onTouchStart = () => {
      onPointerLeave();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerover', onPointerOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('touchstart', onTouchStart, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      delete document.documentElement.dataset.customCursor;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerover', onPointerOver);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('touchstart', onTouchStart);
    };
  }, []);

  return (
    <div aria-hidden="true" className="hidden md:block">
      <div
        ref={ringRef}
        style={{
          width: '34px',
          height: '34px',
          border: '1.5px solid #FF7425',
          opacity: 0,
        }}
        className="pointer-events-none fixed top-0 left-0 z-[100] rounded-full transition-[background-color,opacity,transform] duration-150 ease-out will-change-transform"
      />
      <div
        ref={dotRef}
        style={{
          width: '6px',
          height: '6px',
          backgroundColor: '#FF7425',
          opacity: 0,
        }}
        className="pointer-events-none fixed top-0 left-0 z-[101] rounded-full transition-opacity duration-150 will-change-transform"
      />
    </div>
  );
}
