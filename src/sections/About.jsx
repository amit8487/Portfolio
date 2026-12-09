import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';

export default function About({ about }) {
  const sectionRef = useRef(null);
  const lenis = useLenis();
  const [inView, setInView] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !about || inView) return undefined;

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [about, inView]);

  if (!about) return null;

  const handleExploreProjects = () => {
    const target =
      document.querySelector('#projects') || document.querySelector('#work');
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.1, offset: -80 });
      return;
    }
    target.scrollIntoView({ behavior: 'smooth' });
  };

  const focusBars = about.focusBars ?? [];
  const codeLines = about.codePreview ?? [];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 mx-auto max-w-7xl px-6 py-24 md:px-16 md:py-36"
    >
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
        {/* Left Column: Offset Overlapping Visual Cards + Dot-Grid Accents */}
        <div className="pb-10 lg:col-span-5 lg:pb-8">
          <div className="relative">
            {/* Top-left subtle white dot-matrix accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -left-6 h-28 w-28"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255, 255, 255, 0.18) 1.5px, transparent 1.5px)',
                backgroundSize: '12px 12px',
              }}
            />

            {/* Bottom-right #FF7425 dot-matrix accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -bottom-12 h-28 w-28"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255, 116, 37, 0.4) 1.5px, transparent 1.5px)',
                backgroundSize: '12px 12px',
              }}
            />

            {/* Primary Back Card */}
            <div
              data-cursor="hover"
              className={`relative aspect-[4/5] w-[82%] overflow-hidden border border-white/10 bg-[#0E0E0E] transition-all duration-700 ease-out ${
                inView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
            >
              {/* Subtle #FF7425 top-left corner bracket */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-4 z-10 h-5 w-5 border-t-2 border-l-2 border-[#FF7425]"
              />

              {about.imageUrl ? (
                <>
                  <img
                    src={about.imageUrl}
                    alt={about.imageAlt ?? 'Engineering workspace'}
                    className="h-full w-full object-cover grayscale contrast-115"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                  />
                </>
              ) : (
                <div className="flex h-full w-full flex-col justify-between p-6 pt-12 sm:p-8 sm:pt-14">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] tracking-widest text-[#9A9A9A] uppercase">
                    <span>SYSTEMS // TOPOLOGY</span>
                    <span className="text-[#FF7425]">ASGI / REDIS</span>
                  </div>

                  {/* Minimal architectural topology diagram */}
                  <div className="my-4 space-y-3 font-mono text-[11px]">
                    <div className="flex items-center justify-between border border-white/10 bg-black/70 px-3 py-2 text-white">
                      <span>INGEST</span>
                      <span className="text-[#9A9A9A]">REST / HTTP2</span>
                    </div>
                    <div className="ml-4 h-3 w-px bg-[#FF7425]/60" />
                    <div className="flex items-center justify-between border border-[#FF7425]/35 bg-black/80 px-3 py-2 text-white">
                      <span>VALIDATE</span>
                      <span className="text-[#FF7425]">LIBMAGIC + C++</span>
                    </div>
                    <div className="ml-4 h-3 w-px bg-white/20" />
                    <div className="flex items-center justify-between border border-white/10 bg-black/70 px-3 py-2 text-white">
                      <span>PERSIST</span>
                      <span className="text-[#9A9A9A]">REDIS TTL / SQL</span>
                    </div>
                  </div>

                  {/* Minimal terminal code preview */}
                  <div className="overflow-hidden border border-white/10 bg-black/90 p-3.5">
                    <div className="mb-2 flex items-center gap-1.5 font-mono text-[9px] tracking-widest text-[#9A9A9A] uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF7425]" />
                      <span>share_service.py</span>
                    </div>
                    <pre className="m-0 overflow-hidden font-mono text-[10px] leading-relaxed text-white/80">
                      <code>{codeLines.join('\n')}</code>
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Overlapping Foreground Card */}
            <div
              data-cursor="hover"
              style={{ transitionDelay: inView ? '150ms' : '0ms' }}
              className={`absolute right-0 -bottom-8 z-10 flex aspect-square w-[58%] flex-col justify-between border border-[#FF7425]/40 bg-[#121212] p-4 shadow-2xl transition-all duration-700 ease-out sm:p-6 ${
                inView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
            >
              <div className="font-mono text-[10px] tracking-widest text-[#FF7425] uppercase sm:text-[11px]">
                {about.focusCard?.tag ?? '// CURRENT FOCUS'}
              </div>

              <div>
                <h3 className="font-display text-base leading-tight font-extrabold tracking-tight text-white uppercase sm:text-xl">
                  {about.focusCard?.title ?? 'BACKEND & DSA'}
                </h3>
                <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#9A9A9A] sm:text-[11px]">
                  {about.focusCard?.stack ?? 'Python · FastAPI · C++ · SQL · Redis'}
                </p>
              </div>

              <div className="h-[3px] w-10 bg-[#FF7425]" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Bio, Animated Focus Bars & Pill CTA */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF7425]/40 bg-[#FF7425]/10 px-4 py-1.5 font-mono text-xs tracking-widest text-[#FF7425] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF7425]" aria-hidden="true" />
            <span>{about.badge ?? 'ABOUT ME'}</span>
          </div>

          <h2 className="font-display mt-6 text-3xl leading-[1.08] font-extrabold tracking-tight text-white uppercase sm:text-4xl md:text-5xl">
            {about.headingPrefix}{' '}
            <span className="text-outline-orange">{about.headingAccent}</span>{' '}
            {about.headingSuffix}
          </h2>

          <div className="mt-6 max-w-xl space-y-4 text-sm leading-relaxed text-[#9A9A9A] md:text-base">
            {(about.paragraphs ?? []).map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {/* 3 Animated Core Focus Bars */}
          <div className="mt-8 space-y-5">
            {focusBars.map((bar, idx) => (
              <div key={bar.label}>
                <div className="flex items-center justify-between gap-4 font-mono text-xs">
                  <span className="tracking-wider text-white uppercase">
                    {bar.label}
                  </span>
                  <span className="shrink-0 font-semibold text-[#FF7425] tabular-nums">
                    {bar.value}%
                  </span>
                </div>
                <div className="mt-2 h-[3px] w-full overflow-hidden bg-white/10">
                  <div
                    style={{
                      width: inView ? `${bar.value}%` : '0%',
                      transitionDelay: inView ? `${idx * 120}ms` : '0ms',
                    }}
                    className="h-full bg-[#FF7425] transition-[width] duration-1000 ease-out"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Action Row */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleExploreProjects}
              data-cursor="hover"
              className="rounded-full bg-[#FF7425] px-7 py-3 text-xs font-semibold tracking-widest text-black uppercase transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
            >
              {about.primaryCtaLabel ?? 'EXPLORE PROJECTS'} &#8600;
            </button>

            <a
              href={about.resumeUrl ?? '/Amit_Kumar_Resume.pdf'}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="hover"
              className="rounded-full border border-white/25 px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition-colors hover:border-[#FF7425] hover:text-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
            >
              {about.secondaryCtaLabel ?? 'RESUME PDF'} &#8599;
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
