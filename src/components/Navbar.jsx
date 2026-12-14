import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { useLenis } from 'lenis/react';
import BranchedMenu from '@/components/BranchedMenu';
import LampThemeToggle from '@/components/LampThemeToggle';
import NavParkourRunner from '@/components/NavParkourRunner';
import { useTheme } from '@/context/useTheme';

const NAV_SECTION_IDS = ['home', 'about', 'projects', 'capabilities', 'contact'];

function detectActiveSection() {
  if (typeof window === 'undefined') return 'home';
  const doc = document.documentElement;
  if (window.scrollY + window.innerHeight >= doc.scrollHeight - 40) {
    if (document.getElementById('contact')) return 'contact';
  }
  const triggerY = window.innerHeight * 0.4;
  let current = 'home';
  for (const id of NAV_SECTION_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.getBoundingClientRect().top <= triggerY) {
      current = id;
    }
  }
  return current;
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const HomeIcon = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <path d="M2.5 6.8L8 2.2l5.5 4.6V13.5a.8.8 0 0 1-.8.8H3.3a.8.8 0 0 1-.8-.8V6.8Z" />
    <path d="M6.2 14.3V9.2h3.6v5.1" />
  </svg>
);

const UserIcon = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <circle cx="8" cy="5.2" r="2.6" />
    <path d="M3 13.8c.7-2.4 2.6-3.6 5-3.6s4.3 1.2 5 3.6" />
  </svg>
);

const TerminalIcon = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <rect x="2" y="2.8" width="12" height="10.4" rx="1.8" />
    <path d="m4.8 6.3 2 1.8-2 1.8M8.4 9.9h2.8" />
  </svg>
);

const LayersIcon = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <path d="M8 2 14 5.2 8 8.4 2 5.2 8 2Z" />
    <path d="M2 8.2 8 11.4 14 8.2" />
    <path d="M2 11.1 8 14.3 14 11.1" />
  </svg>
);

const MailIcon = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <rect x="2" y="3.2" width="12" height="9.6" rx="1.5" />
    <path d="m2.5 4.4 5.5 4 5.5-4" />
  </svg>
);

const GithubIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M8 1.5a6.5 6.5 0 0 0-2.055 12.667c.325.06.444-.14.444-.312 0-.154-.006-.665-.009-1.207-1.807.393-2.188-.766-2.188-.766-.295-.75-.721-.95-.721-.95-.59-.403.045-.395.045-.395.652.046.995.67.995.67.58.994 1.522.707 1.893.54.059-.42.227-.707.413-.87-1.443-.164-2.96-.721-2.96-3.21 0-.71.254-1.29.67-1.744-.067-.164-.29-.826.064-1.72 0 0 .546-.175 1.788.666a6.24 6.24 0 0 1 3.256 0c1.241-.841 1.786-.666 1.786-.666.355.894.132 1.556.065 1.72.417.454.669 1.034.669 1.744 0 2.495-1.52 3.044-2.967 3.205.233.2.441.596.441 1.202 0 .868-.008 1.568-.008 1.781 0 .173.117.376.447.312A6.501 6.501 0 0 0 8 1.5Z"
    />
  </svg>
);

const LinkedinIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4">
    <path d="M3.7 5.9H1.8v7.6h1.9V5.9ZM2.75 2.4a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM14.2 9.1c0-2-.95-3.3-2.65-3.3-1.1 0-1.75.58-2.05 1.1V5.9H7.6v7.6h1.9V9.7c0-.95.48-1.6 1.35-1.6.82 0 1.2.62 1.2 1.6v3.8h1.9V9.1h.25Z" />
  </svg>
);

const SendIcon = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <path d="M14.2 1.8 7.3 8.7" />
    <path d="M14.2 1.8 9.8 14.2l-2.5-5.5-5.5-2.5L14.2 1.8Z" />
  </svg>
);

const FileIcon = (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <path d="M4.2 2h4.9L12.5 5.4V13a1 1 0 0 1-1 1H4.2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" />
    <path d="M9 2v3.5h3.5M5.6 8.5h4.8M5.6 11h3.2" />
  </svg>
);

export default function Navbar({ profile }) {
  const { isDark, toggleTheme, toggleButtonRef } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [arrowOpen, setArrowOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const [menuSession, setMenuSession] = useState(0);
  const [hasPlayedGateEntry, setHasPlayedGateEntry] = useState(false);
  const [isNavExpanded, setIsNavExpanded] = useState(true);
  const [isConnectExpanded, setIsConnectExpanded] = useState(true);
  const [menuContentEl, setMenuContentEl] = useState(null);

  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const navHeaderRef = useRef(null);
  const connectHeaderRef = useRef(null);
  const navBtnRef = useRef(null);
  const runnerRef = useRef(null);
  const tlRef = useRef(null);
  const isClosingRef = useRef(false);
  const prevOverflowRef = useRef('');
  const pendingNavIdRef = useRef(0);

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

  const unlockScroll = useCallback(() => {
    document.body.style.overflow = prevOverflowRef.current;
    lenis?.start();
  }, [lenis]);

  const handleGateEntryStart = useCallback(() => {
    setHasPlayedGateEntry(true);
  }, []);

  const handleBranchToggle = useCallback((sectionIndex, isOpen) => {
    if (sectionIndex === 0) {
      setIsNavExpanded(isOpen);
    } else if (sectionIndex === 1) {
      setIsConnectExpanded(isOpen);
    }
  }, []);

  const defaultOpenSections = useMemo(() => {
    const sections = [];
    if (isNavExpanded) sections.push(0);
    if (isConnectExpanded) sections.push(1);
    return sections;
  }, [isNavExpanded, isConnectExpanded]);

  const closeMenu = useCallback(
    (onAfterUnlock = null) => {
      if (!menuOpen || isClosingRef.current) return;
      isClosingRef.current = true;
      pendingNavIdRef.current += 1;
      setArrowOpen(false);

      tlRef.current?.kill();
      tlRef.current = null;

      unlockScroll();
      onAfterUnlock?.();

      const overlay = overlayRef.current;
      const panel = panelRef.current;

      if (!overlay) {
        setMenuOpen(false);
        setArrowOpen(false);
        isClosingRef.current = false;
        return;
      }

      overlay.style.pointerEvents = 'none';

      const finish = () => {
        setMenuOpen(false);
        setArrowOpen(false);
        isClosingRef.current = false;
      };

      if (prefersReducedMotion()) {
        const tl = gsap.timeline({ onComplete: finish });
        tl.to(overlay, { opacity: 0, duration: 0.15, ease: 'power1.in' }, 0);
        tlRef.current = tl;
        return;
      }

      const tl = gsap.timeline({ onComplete: finish });
      if (panel) {
        tl.to(
          panel,
          { opacity: 0, y: 10, scale: 0.98, duration: 0.22, ease: 'power2.in' },
          0
        );
      }
      tl.to(
        overlay,
        { opacity: 0, duration: 0.24, ease: 'power2.in' },
        0
      );
      tlRef.current = tl;
    },
    [menuOpen, unlockScroll]
  );

  useLayoutEffect(() => {
    if (!menuOpen) return undefined;
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    if (!overlay) return undefined;

    isClosingRef.current = false;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        const tl = gsap.timeline();
        tl.fromTo(
          overlay,
          { opacity: 0 },
          { opacity: 1, duration: 0.15, ease: 'power1.out' },
          0
        );
        tlRef.current = tl;
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        overlay,
        { opacity: 0 },
        { opacity: 1, duration: 0.26, ease: 'power2.out' },
        0
      );
      if (panel) {
        tl.fromTo(
          panel,
          { opacity: 0, y: 16, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.34,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0.04
        );
      }
      tlRef.current = tl;
    });

    return () => {
      tlRef.current?.kill();
      tlRef.current = null;
      ctx.revert();
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    lenis?.stop();
    prevOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = e => {
      if (e.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflowRef.current;
      lenis?.start();
    };
  }, [menuOpen, lenis, closeMenu]);

  const scrollToTarget = useCallback(
    (selector, fallbackSelector) => {
      const el =
        document.querySelector(selector) ||
        (fallbackSelector ? document.querySelector(fallbackSelector) : null);

      if (!el) return;
      if (lenis) {
        lenis.start();
        requestAnimationFrame(() => {
          lenis.scrollTo(el, {
            duration: 1.1,
            offset: el.id === 'home' || el.id === 'hero' ? 0 : -80,
          });
        });
        return;
      }
      el.scrollIntoView({ behavior: 'smooth' });
    },
    [lenis]
  );

  const handleOpenMenu = () => {
    setActiveNav(detectActiveSection());
    setMenuSession(prev => prev + 1);
    setMenuOpen(true);
    setArrowOpen(true);
  };

  const branchedItems = useMemo(() => {
    const links = profile?.links ?? {};
    const rawEmail = profile?.email?.trim() || 'amitpal8487@gmail.com';
    const mailtoHref = rawEmail.startsWith('mailto:')
      ? rawEmail
      : `mailto:${rawEmail}`;
    return [
      {
        label: 'Navigation',
        children: [
          {
            value: 'home',
            label: 'Home',
            icon: HomeIcon,
            target: '#home',
            fallback: '#hero',
          },
          {
            value: 'about',
            label: 'About Me',
            icon: UserIcon,
            target: '#about',
            fallback: '#about',
          },
          {
            value: 'projects',
            label: 'Projects',
            icon: TerminalIcon,
            target: '#projects',
            fallback: '#work',
          },
          {
            value: 'capabilities',
            label: 'Capabilities',
            icon: LayersIcon,
            target: '#capabilities',
            fallback: '#capabilities',
          },
          {
            value: 'contact',
            label: 'Contact',
            icon: MailIcon,
            target: '#contact',
            fallback: '#contact',
          },
        ],
      },
      {
        label: 'Connect',
        children: [
          {
            value: 'github',
            label: 'GitHub',
            icon: GithubIcon,
            href: links.github ?? 'https://github.com/amit8487',
          },
          {
            value: 'linkedin',
            label: 'LinkedIn',
            icon: LinkedinIcon,
            href: links.linkedin ?? 'https://linkedin.com/in/amit1608',
          },
          {
            value: 'send-mail',
            label: 'Send Mail',
            icon: SendIcon,
            href: mailtoHref,
          },
          {
            value: 'resume',
            label: 'Resume PDF',
            icon: FileIcon,
            href: links.resume ?? '/Amit_Kumar_Resume.pdf',
          },
        ],
      },
    ];
  }, [profile]);

  const handleBranchSelect = useCallback(
    (value, item) => {
      const actionId = ++pendingNavIdRef.current;

      const finishSelection = () => {
        if (pendingNavIdRef.current !== actionId) return;

        if (item?.href) {
          if (item.href.startsWith('mailto:')) {
            closeMenu(() => {
              window.location.href = item.href;
            });
            return;
          }
          closeMenu();
          return;
        }

        if (item?.target) {
          closeMenu(() => scrollToTarget(item.target, item.fallback));
        }
      };

      if (item?.href) {
        if (!item.href.startsWith('mailto:')) {
          window.open(item.href, '_blank', 'noopener,noreferrer');
        }
        if (runnerRef.current) {
          runnerRef.current.jumpToBranch(
            value,
            { isExternal: true },
            finishSelection
          );
          return;
        }
        finishSelection();
        return;
      }

      if (item?.target) {
        setActiveNav(value);
        if (runnerRef.current) {
          runnerRef.current.jumpToBranch(
            value,
            { isExternal: false },
            finishSelection
          );
          return;
        }
        finishSelection();
      }
    },
    [closeMenu, scrollToTarget]
  );

  const displayName = (profile?.name ?? 'Amit Kumar').toUpperCase();

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 h-20 px-6 transition-colors duration-200 md:px-12 ${scrolled
          ? 'border-b border-[var(--theme-border)] bg-[var(--theme-header-scrolled)] backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
          }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between">
          <button
            type="button"
            data-cursor="hover"
            onClick={() => scrollToTarget('#home', '#hero')}
            className="group flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425] sm:gap-3.5"
          >
            <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF7425] text-[11px] font-extrabold tracking-tight text-black transition-transform duration-200 group-hover:scale-105 sm:h-9 sm:w-9 sm:text-xs">
              AK
            </span>
            <span
              id="nav-brand-target"
              className="font-display text-xs leading-none font-extrabold tracking-[0.12em] whitespace-nowrap text-[var(--theme-ink)] uppercase opacity-0 motion-reduce:opacity-100 sm:text-base sm:tracking-[0.18em]"
            >
              {displayName}
            </span>
          </button>
        </div>
      </header>

      {/* Top-Right Theme Toggle & Rotating Navigation Pointer */}
      <div
        className={`pointer-events-none fixed inset-x-0 top-0 h-20 px-6 md:px-12 ${menuOpen ? 'z-[70]' : 'z-40'
          }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-end gap-2 sm:gap-2.5">
          <button
            ref={toggleButtonRef}
            type="button"
            data-cursor="hover"
            onClick={toggleTheme}
            aria-label="Toggle light and dark mode"
            className={`pointer-events-auto relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border bg-[var(--theme-badge-bg)] text-[var(--theme-ink)] transition-colors duration-200 hover:border-[#FF7425] hover:text-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425] sm:h-11 sm:w-11 ${isDark
              ? 'border-[#FF7425]/40'
              : 'border-[var(--theme-border-cta)]'
              }`}
          >
            <LampThemeToggle isDark={isDark} />
          </button>

          <button
            ref={navBtnRef}
            type="button"
            data-cursor="hover"
            onClick={() => (menuOpen ? closeMenu() : handleOpenMenu())}
            aria-label={
              menuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={menuOpen}
            className={`group pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425] sm:h-12 sm:w-12 ${arrowOpen
              ? 'border-[#FF7425] bg-[var(--theme-header-toggle-open-bg)] text-[#FF7425] hover:bg-[#FF7425]/15'
              : 'border-[var(--theme-border-cta)] text-[var(--theme-ink)] hover:border-[#FF7425] hover:text-[#FF7425]'
              }`}
          >
            <span className="nav-pointer-nudge motion-reduce:animate-none inline-flex h-4 w-4 origin-center items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                className={`h-4 w-4 origin-center transition-transform duration-300 ease-out motion-reduce:transition-none ${arrowOpen ? 'rotate-[135deg]' : 'rotate-0'
                  }`}
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M20.6 3.4a.8.8 0 0 0-.86-.18L3.48 9.95a.8.8 0 0 0 .05 1.5l6.72 2.24 2.24 6.72a.8.8 0 0 0 1.5.05l6.73-16.26a.8.8 0 0 0-.12-.8Z" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          ref={overlayRef}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onClick={() => closeMenu()}
          style={{ WebkitBackdropFilter: 'blur(24px)' }}
          className="fixed inset-0 z-[60] flex flex-col bg-[var(--theme-overlay-backdrop)] backdrop-blur-xl"
        >
          {/* Aligned Top Bar */}
          <div className="h-20 shrink-0 px-6 md:px-12">
            <div className="mx-auto flex h-full max-w-7xl items-center justify-between">
              <button
                type="button"
                data-cursor="hover"
                onClick={e => {
                  e.stopPropagation();
                  closeMenu(() => scrollToTarget('#home', '#hero'));
                }}
                className="group flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425] sm:gap-3.5"
              >
                <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF7425] text-[11px] font-extrabold tracking-tight text-black sm:h-9 sm:w-9 sm:text-xs">
                  AK
                </span>
                <span className="font-display text-xs leading-none font-extrabold tracking-[0.12em] whitespace-nowrap text-[var(--theme-ink)] uppercase sm:text-base sm:tracking-[0.18em]">
                  {displayName}
                </span>
              </button>
            </div>
          </div>

          {/* Glassmorphism Branched Menu Panel */}
          <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 items-center justify-center px-6 pt-1 pb-6 sm:justify-end sm:pt-2 sm:pb-10 md:px-12">
            <div
              ref={panelRef}
              data-lenis-prevent
              onClick={e => e.stopPropagation()}
              style={{
                WebkitBackdropFilter: 'blur(40px)',
                scrollbarWidth: 'thin',
                scrollbarColor: 'var(--theme-scrollbar)',
              }}
              className="max-h-[calc(100dvh-6.25rem)] w-full max-w-md overflow-y-auto border border-[var(--theme-border)] bg-[var(--theme-overlay-panel)] shadow-2xl backdrop-blur-2xl will-change-transform sm:max-h-[calc(100vh-7.5rem)]"
            >
              <div ref={setMenuContentEl} className="relative p-6 sm:p-10">
                <BranchedMenu
                  key={menuSession}
                  items={branchedItems}
                  defaultOpen={defaultOpenSections}
                  defaultActive={activeNav}
                  onSelect={handleBranchSelect}
                  onToggle={handleBranchToggle}
                  navHeaderRef={navHeaderRef}
                  connectHeaderRef={connectHeaderRef}
                  color={isDark ? '#FFFFFF' : '#111111'}
                  accentColor="#FF7425"
                  lineColor={
                    isDark
                      ? 'rgba(255, 255, 255, 0.18)'
                      : 'rgba(17, 17, 17, 0.16)'
                  }
                  width={340}
                  rowHeight={38}
                  indent={42}
                  trunk={14}
                  radius={10}
                  lineWidth={1.6}
                  fontSize={15}
                  drawDuration={380}
                  foldDuration={280}
                />

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--theme-border)] pt-4 font-mono text-[11px] text-[var(--theme-muted)] sm:mt-8 sm:pt-5">
                  <span>{profile?.role ?? 'Backend & Systems Developer'}</span>
                  <span>ESC TO CLOSE</span>
                </div>
              </div>
            </div>
          </div>

          <NavParkourRunner
            key={menuSession}
            ref={runnerRef}
            navBtnRef={navBtnRef}
            navHeaderRef={navHeaderRef}
            connectHeaderRef={connectHeaderRef}
            panelRef={panelRef}
            contentEl={menuContentEl}
            initialActive={activeNav}
            menuSession={menuSession}
            isNavExpanded={isNavExpanded}
            isConnectExpanded={isConnectExpanded}
            skipEntryJump={hasPlayedGateEntry}
            onEntryStart={handleGateEntryStart}
          />
        </div>
      )}
    </>
  );
}
