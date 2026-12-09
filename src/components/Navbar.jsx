import { useEffect, useState } from 'react';
import { useLenis } from 'lenis/react';

const MENU_ITEMS = [
  { num: '01.', label: 'HOME', target: '#hero', fallback: '#hero' },
  { num: '02.', label: 'ABOUT', target: '#about', fallback: '#hero' },
  { num: '03.', label: 'PROJECTS', target: '#work', fallback: '#work' },
  { num: '04.', label: 'CAPABILITIES', target: '#capabilities', fallback: '#work' },
  { num: '05.', label: 'CONTACT', target: '#contact', fallback: '#contact' },
];

export default function Navbar({ profile }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const lenis = useLenis(({ scroll }) => {
    const next = scroll > 40;
    setScrolled(prev => (prev === next ? prev : next));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 40;
      setScrolled(prev => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = e => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [menuOpen, lenis]);

  const scrollToTarget = (selector, fallbackSelector) => {
    const el =
      document.querySelector(selector) ||
      (fallbackSelector ? document.querySelector(fallbackSelector) : null);

    setMenuOpen(false);

    if (!el) return;
    if (lenis) {
      lenis.start();
      requestAnimationFrame(() => {
        lenis.scrollTo(el, { duration: 1.0, offset: el.id === 'hero' ? 0 : -80 });
      });
      return;
    }
    el.scrollIntoView({ behavior: 'smooth' });
  };

  const displayName = (profile?.name ?? 'Amit Kumar').toUpperCase();

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 h-20 px-6 transition-colors duration-200 md:px-12 ${
          scrolled
            ? 'border-b border-white/10 bg-black/80 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between">
          <button
            type="button"
            onClick={() => scrollToTarget('#hero')}
            className="group flex items-center gap-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF7425] font-display text-xs font-extrabold tracking-tight text-black transition-transform duration-200 group-hover:scale-105">
              AK
            </span>
            <span
              id="nav-brand-target"
              className="font-display text-sm leading-none font-extrabold tracking-[0.18em] whitespace-nowrap text-white uppercase opacity-0 motion-reduce:opacity-100 sm:text-base"
            >
              {displayName}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            className="group flex h-12 w-12 items-center justify-center rounded-full border border-white/25 transition-colors duration-200 hover:border-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white transition-colors duration-200 group-hover:bg-[#FF7425]" />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[60] overflow-y-auto bg-black px-6 py-6 md:px-12"
        >
          <div className="mx-auto flex min-h-full max-w-7xl flex-col justify-between">
            <div className="flex h-14 items-center justify-between">
              <div className="flex items-center gap-3.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF7425] font-display text-xs font-extrabold tracking-tight text-black">
                  AK
                </span>
                <span className="font-display text-sm font-bold tracking-[0.14em] text-white uppercase sm:text-base">
                  {displayName}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="group flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white transition-colors duration-200 hover:border-[#FF7425] hover:text-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M4 4L12 12M12 4L4 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <nav aria-label="Fullscreen menu" className="my-12">
              <ul className="flex flex-col border-t border-white/10">
                {MENU_ITEMS.map(item => (
                  <li key={item.label} className="border-b border-white/10">
                    <button
                      type="button"
                      onClick={() => scrollToTarget(item.target, item.fallback)}
                      className="group flex w-full items-baseline gap-5 py-4 text-left transition-colors sm:py-5"
                    >
                      <span className="font-mono text-sm font-medium text-[#FF7425] sm:text-base">
                        {item.num}
                      </span>
                      <span className="font-display text-3xl font-extrabold tracking-tight text-white uppercase transition-all duration-200 group-hover:translate-x-2 group-hover:text-[#FF7425] sm:text-5xl">
                        {item.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-xs text-[#9A9A9A]">
              <span>{profile?.role ?? 'Backend & Systems Developer'}</span>
              <span>ESC TO CLOSE</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
