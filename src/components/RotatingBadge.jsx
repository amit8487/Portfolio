import { useId } from 'react';
import { useLenis } from 'lenis/react';

export default function RotatingBadge({
  targetId = '#about',
  fallbackId = '#work',
}) {
  const pathId = useId();
  const lenis = useLenis();

  const handleClick = () => {
    const target =
      document.querySelector(targetId) ||
      (fallbackId ? document.querySelector(fallbackId) : null);
    if (!target) return;

    if (lenis) {
      lenis.scrollTo(target, { duration: 1.2, offset: -80 });
      return;
    }
    target.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      data-cursor="hover"
      aria-label="Scroll to explore about section"
      className="group relative flex h-[104px] w-[104px] items-center justify-center rounded-full border border-[var(--theme-border-strong)] bg-[var(--theme-badge-bg)] transition-colors duration-200 hover:border-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
    >
      <svg
        viewBox="0 0 104 104"
        width="104"
        height="104"
        className="pointer-events-none h-full w-full animate-[spin_14s_linear_infinite] motion-reduce:animate-none"
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 52, 52 m -39, 0 a 39,39 0 1,1 78,0 a 39,39 0 1,1 -78,0"
          />
        </defs>
        <text
          fill="var(--theme-muted)"
          fontSize="7.6"
          fontWeight="600"
          letterSpacing="1.6"
          className="font-mono uppercase transition-colors duration-200 group-hover:fill-[var(--theme-ink)]"
        >
          <textPath
            href={`#${pathId}`}
            startOffset="0%"
            textLength="238"
            lengthAdjust="spacing"
          >
            SCROLL TO EXPLORE • BACKEND &amp; DSA •
          </textPath>
        </text>
      </svg>

      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="#FF7425"
          strokeWidth="1.75"
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
          aria-hidden="true"
        >
          <path
            d="M8 3.5V12.5M8 12.5L4 8.5M8 12.5L12 8.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  );
}
