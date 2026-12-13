import { useEffect, useState } from 'react';
import { useLenis } from 'lenis/react';

const SIZE = 44;
const STROKE = 2;
const RADIUS = (SIZE - STROKE * 2) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ScrollProgressBtn() {
  const [progress, setProgress] = useState(0);

  const lenis = useLenis(({ limit, scroll, progress: nextProgress }) => {
    const safeProgress =
      limit > 0
        ? Math.min(1, Math.max(0, nextProgress ?? scroll / limit))
        : 0;
    setProgress(safeProgress);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  const handleScrollTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.0 });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label="Scroll back to top"
      className="group fixed right-6 bottom-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--theme-surface)] text-[var(--theme-ink)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
    >
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="pointer-events-none absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="var(--theme-border-strong)"
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#FF7425"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
        />
      </svg>

      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="relative z-10 h-4 w-4 text-[var(--theme-ink)] transition-colors duration-200 group-hover:text-[#FF7425]"
        aria-hidden="true"
      >
        <path
          d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
