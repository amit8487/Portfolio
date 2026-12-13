import { Fragment, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useLenis } from 'lenis/react';
import RotatingBadge from '@/components/RotatingBadge';

function StatCounter({ value, suffix = '', label }) {
  const target = Number(value) || 0;
  const [count, setCount] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const counter = { val: 0 };

    if (reduced || target <= 0) {
      const id = requestAnimationFrame(() => setCount(target));
      return () => cancelAnimationFrame(id);
    }

    const tween = gsap.to(counter, {
      val: target,
      duration: 1.2,
      ease: 'power3.out',
      onUpdate: () => {
        setCount(Math.round(counter.val));
      },
    });

    return () => {
      tween.kill();
    };
  }, [target]);

  return (
    <div>
      <div className="font-display text-3xl font-bold tracking-tight text-[#FF7425] tabular-nums md:text-4xl">
        {count}
        {suffix}
      </div>
      <div className="mt-1 font-mono text-[11px] tracking-widest text-[#9A9A9A] uppercase">
        {label}
      </div>
    </div>
  );
}

export default function Hero({ profile }) {
  const sectionRef = useRef(null);
  const orbRef = useRef(null);
  const headlineWrapperRef = useRef(null);

  const applyHeadlineScroll = scroll => {
    const wrapper = headlineWrapperRef.current;
    if (!wrapper) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wrapper.style.transform = 'scale(1)';
      wrapper.style.filter = 'none';
      wrapper.style.opacity = '1';
      return;
    }

    const vh = Math.max(1, window.innerHeight);
    const p = Math.min(1, Math.max(0, scroll / (vh * 0.45)));
    const scale = 1 + 0.45 * p;
    const blur = 4 * p;
    const fadeP = Math.min(1, p / 0.85);
    const opacity = 1 - fadeP;

    wrapper.style.transform = `scale(${scale.toFixed(4)})`;
    wrapper.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
    wrapper.style.opacity = String(opacity.toFixed(4));
  };

  const lenis = useLenis(({ scroll }) => {
    applyHeadlineScroll(scroll);
  }, []);

  useEffect(() => {
    if (!profile) return undefined;
    const sync = () => applyHeadlineScroll(lenis?.scroll ?? window.scrollY ?? 0);
    sync();
    window.addEventListener('resize', sync, { passive: true });
    window.addEventListener('scroll', sync, { passive: true });
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('scroll', sync);
    };
  }, [profile, lenis]);

  // Staggered mount reveal for 3-line display headline
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || !profile) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lines = root.querySelectorAll('.hero-headline-line');
    if (!lines.length) return undefined;

    if (reduced) {
      gsap.set(lines, { y: 0, opacity: 1 });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lines,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.12,
          clearProps: 'transform',
        }
      );
    }, root);

    return () => ctx.revert();
  }, [profile]);

  // Smooth desktop mouse parallax (+/-12px max) on circular centerpiece
  useEffect(() => {
    const orb = orbRef.current;
    if (!orb || !profile) return undefined;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const desktopQuery = window.matchMedia('(min-width: 768px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || !desktopQuery.matches || reduced.matches) {
      return undefined;
    }

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId = 0;
    let last = performance.now();

    const tick = now => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const factor = 1 - Math.exp(-dt * 8);
      current.x += (target.x - current.x) * factor;
      current.y += (target.y - current.y) * factor;
      orb.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;

      if (
        Math.abs(target.x - current.x) > 0.05 ||
        Math.abs(target.y - current.y) > 0.05
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = e => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      target.x = Math.max(-12, Math.min(12, nx * 12));
      target.y = Math.max(-12, Math.min(12, ny * 12));
      wake();
    };

    const onPointerLeave = () => {
      target.x = 0;
      target.y = 0;
      wake();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [profile]);

  if (!profile) {
    return <section id="home" className="relative z-10 min-h-screen" />;
  }

  const hero = profile.hero ?? {};
  const headline = hero.headline ?? ['BACKEND', 'SYSTEMS', 'ENGINEER'];
  const stats = hero.stats ?? [
    { value: 300, suffix: '+', label: 'DSA PROBLEMS SOLVED' },
    { value: 10, suffix: '+', label: 'SYSTEMS BUILT' },
  ];
  const socialLinks = [
    { label: 'GITHUB', href: profile.links?.github },
    { label: 'LEETCODE', href: profile.links?.leetcode },
    { label: 'LINKEDIN', href: profile.links?.linkedin },
  ].filter(item => Boolean(item.href));

  const scrollToProjects = () => {
    const target =
      document.querySelector('#projects') || document.querySelector('#work');
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.1, offset: -80 });
      return;
    }
    target.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative z-10 flex min-h-screen flex-col justify-between overflow-hidden px-6 pt-28 pb-10 md:px-16"
    >
      {/* Keep #hero anchor compatible with Brick 1 Navbar */}
      <span
        id="hero"
        className="pointer-events-none absolute top-0 left-0"
        aria-hidden="true"
      />

      {/* Left Vertical Rail (Desktop) */}
      <aside
        aria-label="Social links"
        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        className="absolute top-1/2 left-6 z-20 hidden -translate-y-1/2 items-center gap-3 font-mono text-[11px] tracking-widest text-[#9A9A9A] uppercase lg:flex"
      >
        {socialLinks.map((item, idx) => (
          <Fragment key={item.label}>
            {idx > 0 && <span aria-hidden="true">·</span>}
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="hover"
              className="transition-colors duration-200 hover:text-[#FF7425]"
            >
              {item.label}
            </a>
          </Fragment>
        ))}
      </aside>

      {/* Right Vertical Rail (Desktop) */}
      <aside
        aria-label="Developer stack indicator"
        style={{ writingMode: 'vertical-rl' }}
        className="absolute top-1/2 right-6 z-20 hidden -translate-y-1/2 items-center gap-3 font-mono text-[11px] tracking-widest text-[#9A9A9A] uppercase lg:flex"
      >
        <span
          className="h-2 w-2 animate-pulse rounded-full bg-[#FF7425]"
          aria-hidden="true"
        />
        <span>{hero.railText ?? 'AMIT KUMAR — PYTHON · C++ · FASTAPI · DSA'}</span>
      </aside>

      {/* Top spacer to vertically balance centerpiece */}
      <div className="h-2 shrink-0" aria-hidden="true" />

      {/* Centerpiece: Circular Visual + Overlapping 3-Line Display Headline */}
      <div className="relative my-6 grid w-full grid-cols-[minmax(0,1fr)] place-items-center">
        <div
          ref={orbRef}
          className="relative col-start-1 row-start-1 h-[240px] w-[240px] overflow-hidden rounded-full border border-white/10 bg-[#0E0E0E] will-change-transform sm:h-[320px] sm:w-[320px] md:h-[400px] md:w-[400px]"
        >
          {hero.portraitUrl ? (
            <img
              src={hero.portraitUrl}
              alt={hero.portraitAlt ?? profile.name}
              className="h-full w-full object-cover grayscale contrast-125"
            />
          ) : (
            <div className="pointer-events-none relative h-full w-full bg-[#090909]" aria-hidden="true">
              {/* Abstract monochrome + amber-tinted editorial geometry */}
              <svg
                viewBox="0 0 400 400"
                className="pointer-events-none h-full w-full opacity-90"
                fill="none"
              >
                <defs>
                  <radialGradient id="heroOrbCore" cx="44%" cy="40%" r="58%">
                    <stop offset="0%" stopColor="#FF7425" stopOpacity="0.22" />
                    <stop offset="45%" stopColor="#1B1613" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.98" />
                  </radialGradient>
                </defs>
                <rect width="400" height="400" fill="url(#heroOrbCore)" />

                {/* Outer dashed ring: slow clockwise revolution */}
                <g className="hero-orb-ring hero-orb-ring-outer motion-reduce:animate-none">
                  <circle
                    cx="200"
                    cy="200"
                    r="152"
                    stroke="rgba(255, 255, 255, 0.11)"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                </g>

                {/* Middle orange ring & curved orbital arcs: slow counter-clockwise revolution */}
                <g className="hero-orb-ring hero-orb-ring-mid motion-reduce:animate-none">
                  <circle
                    cx="200"
                    cy="200"
                    r="110"
                    stroke="rgba(255, 116, 37, 0.28)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="310"
                    cy="200"
                    r="1.75"
                    fill="rgba(255, 116, 37, 0.65)"
                  />
                  <path
                    d="M40 270 C 130 190, 240 120, 360 135"
                    stroke="rgba(255, 116, 37, 0.35)"
                    strokeWidth="1.25"
                  />
                  <path
                    d="M55 310 C 165 230, 255 170, 355 215"
                    stroke="rgba(255, 255, 255, 0.14)"
                    strokeWidth="1"
                  />
                </g>

                {/* Inner ring & faint crosshair: very slow clockwise revolution */}
                <g className="hero-orb-ring hero-orb-ring-inner motion-reduce:animate-none">
                  <circle
                    cx="200"
                    cy="200"
                    r="64"
                    stroke="rgba(255, 255, 255, 0.14)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="200"
                    cy="136"
                    r="1.5"
                    fill="rgba(255, 255, 255, 0.45)"
                  />
                  <line
                    x1="200"
                    y1="24"
                    x2="200"
                    y2="376"
                    stroke="rgba(255, 255, 255, 0.06)"
                    strokeWidth="1"
                  />
                  <line
                    x1="24"
                    y1="200"
                    x2="376"
                    y2="200"
                    stroke="rgba(255, 255, 255, 0.06)"
                    strokeWidth="1"
                  />
                </g>
              </svg>
            </div>
          )}

          {/* Dark radial vignette + subtle #FF7425 rim light */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(0,0,0,0.08) 32%, rgba(0,0,0,0.78) 88%, rgba(0,0,0,0.96) 100%)',
              boxShadow:
                'inset 0 0 36px rgba(255, 116, 37, 0.18), inset -18px -24px 48px rgba(0, 0, 0, 0.92)',
            }}
          />
        </div>

        <div className="relative z-10 col-start-1 row-start-1 flex w-full min-w-0 flex-col items-center">
          <span
            id="hero-name-origin"
            className="font-display invisible mb-4 block text-[1.5rem] leading-none font-extrabold tracking-[0.18em] whitespace-nowrap text-white uppercase select-none motion-reduce:visible sm:text-[2.25rem] md:mb-6 md:text-[2.7rem]"
          >
            {(profile.name ?? 'AMIT KUMAR').toUpperCase()}
          </span>

          <div
            ref={headlineWrapperRef}
            className="w-full min-w-0 origin-center will-change-transform"
          >
            <h1 className="font-display flex w-full min-w-0 flex-col items-center text-center font-extrabold tracking-tight uppercase leading-[0.88] select-none">
              <span className="hero-headline-line block text-[6.56vw] text-white sm:text-[6.88vw] md:text-[6.24vw]">
                {headline[0]}
              </span>
              <span className="hero-headline-line text-outline-orange block text-[6.56vw] sm:text-[6.88vw] md:text-[6.24vw]">
                {headline[1]}
              </span>
              <span className="hero-headline-line block text-[6.56vw] text-white sm:text-[6.88vw] md:text-[6.24vw]">
                {headline[2]}
              </span>
            </h1>
          </div>
        </div>
      </div>

      {/* Bottom Hero Bar (3-Column Row) */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-end gap-8 pt-6 md:grid-cols-3">
        {/* Left: 2 Animated Orange Stat Counters */}
        <div className="flex items-center gap-10">
          {stats.map(stat => (
            <StatCounter
              key={stat.label}
              value={stat.value}
              suffix={stat.suffix}
              label={stat.label}
            />
          ))}
        </div>

        {/* Center: Rotating Circular SVG Badge */}
        <div className="flex justify-start md:justify-center">
          <RotatingBadge targetId="#about" fallbackId="#work" />
        </div>

        {/* Right: Concise Pitch + Pill CTA */}
        <div className="flex flex-col items-start gap-4 md:items-end md:text-right">
          <p className="max-w-xs text-sm leading-relaxed text-[#9A9A9A]">
            {hero.pitch ??
              'Building fast APIs, reliable backend systems, and algorithmically sound software in Python & C++.'}
          </p>
          <button
            type="button"
            onClick={scrollToProjects}
            data-cursor="hover"
            className="rounded-full border border-white/25 px-6 py-2.5 text-xs font-semibold tracking-widest text-white uppercase transition-all hover:border-[#FF7425] hover:bg-[#FF7425] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
          >
            {hero.ctaLabel ?? 'VIEW WORK'} &#8599;
          </button>
        </div>
      </div>
    </section>
  );
}
