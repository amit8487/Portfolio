import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { useLenis } from 'lenis/react';
import MarqueeBanner from '@/components/MarqueeBanner';
import { useTheme } from '@/context/useTheme';

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function computeFlipDelta(sourceRect, targetRect) {
  if (
    !sourceRect ||
    !targetRect ||
    targetRect.width <= 0 ||
    targetRect.height <= 0
  ) {
    return { dx: 0, dy: 16, scaleX: 0.94, scaleY: 0.94 };
  }

  return {
    dx:
      sourceRect.left +
      sourceRect.width / 2 -
      (targetRect.left + targetRect.width / 2),
    dy:
      sourceRect.top +
      sourceRect.height / 2 -
      (targetRect.top + targetRect.height / 2),
    scaleX: sourceRect.width / targetRect.width,
    scaleY: sourceRect.height / targetRect.height,
  };
}

export default function Projects({ projects = [], githubUrl }) {
  const { isDark } = useTheme();
  const [selectedProject, setSelectedProject] = useState(null);
  const [dimmedProjectId, setDimmedProjectId] = useState(null);
  const [isModalScrollable, setIsModalScrollable] = useState(false);

  const activeTileRef = useRef(null);
  const fallbackRectRef = useRef(null);
  const backdropRef = useRef(null);
  const modalCardRef = useRef(null);
  const contentRef = useRef(null);
  const timelineRef = useRef(null);
  const isClosingRef = useRef(false);

  const lenis = useLenis();

  const getSourceRect = useCallback(() => {
    const tileEl = activeTileRef.current;
    if (tileEl?.isConnected) {
      return tileEl.getBoundingClientRect();
    }
    return fallbackRectRef.current;
  }, []);

  const handleOpenProject = (project, event) => {
    if (selectedProject || isClosingRef.current) return;
    const tileEl = event.currentTarget;
    activeTileRef.current = tileEl;
    fallbackRectRef.current = tileEl.getBoundingClientRect();
    isClosingRef.current = false;
    setIsModalScrollable(false);
    setDimmedProjectId(project.id);
    setSelectedProject(project);
  };

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    setIsModalScrollable(false);
    setDimmedProjectId(null);

    timelineRef.current?.kill();
    timelineRef.current = null;

    const finishClose = () => {
      setSelectedProject(null);
      isClosingRef.current = false;
      lenis?.start();
    };

    const backdrop = backdropRef.current;
    const card = modalCardRef.current;
    const content = contentRef.current;

    if (!backdrop || !card) {
      finishClose();
      return;
    }

    if (prefersReducedMotion()) {
      const tl = gsap.timeline({ onComplete: finishClose });
      tl.to(card, { opacity: 0, duration: 0.15, ease: 'power1.in' }, 0);
      tl.to(backdrop, { opacity: 0, duration: 0.15, ease: 'power1.in' }, 0);
      timelineRef.current = tl;
      return;
    }

    // Read current mid-flight transform in case close was triggered before open settled
    const curX = Number(gsap.getProperty(card, 'x')) || 0;
    const curY = Number(gsap.getProperty(card, 'y')) || 0;
    const curScaleX = Number(gsap.getProperty(card, 'scaleX')) || 1;
    const curScaleY = Number(gsap.getProperty(card, 'scaleY')) || 1;

    gsap.set(card, { clearProps: 'transform' });
    const targetRect = card.getBoundingClientRect();
    const sourceRect = getSourceRect();
    const { dx, dy, scaleX, scaleY } = computeFlipDelta(
      sourceRect,
      targetRect
    );

    gsap.set(card, {
      x: curX,
      y: curY,
      scaleX: curScaleX,
      scaleY: curScaleY,
      transformOrigin: 'center center',
    });

    const tl = gsap.timeline({ onComplete: finishClose });

    if (content) {
      tl.to(content, { opacity: 0, duration: 0.12, ease: 'power1.in' }, 0);
    }

    tl.to(
      card,
      {
        x: dx,
        y: dy,
        scaleX,
        scaleY,
        opacity: 0,
        duration: 0.36,
        ease: 'power3.inOut',
        transformOrigin: 'center center',
      },
      0.04
    );

    tl.to(
      backdrop,
      {
        opacity: 0,
        duration: 0.32,
        ease: 'power2.inOut',
      },
      0
    );

    timelineRef.current = tl;
  }, [getSourceRect, lenis]);

  useLayoutEffect(() => {
    if (!selectedProject) return undefined;
    const backdrop = backdropRef.current;
    const card = modalCardRef.current;
    const content = contentRef.current;
    if (!backdrop || !card) return undefined;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        const tl = gsap.timeline({
          onComplete: () => {
            setIsModalScrollable(true);
          },
        });
        tl.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.15, ease: 'power1.out' },
          0
        );
        tl.fromTo(
          card,
          { opacity: 0 },
          { opacity: 1, duration: 0.15, ease: 'power1.out' },
          0
        );
        if (content) {
          gsap.set(content, { opacity: 1, y: 0 });
        }
        timelineRef.current = tl;
        return;
      }

      const targetRect = card.getBoundingClientRect();
      const sourceRect = getSourceRect();
      const { dx, dy, scaleX, scaleY } = computeFlipDelta(
        sourceRect,
        targetRect
      );

      const tl = gsap.timeline({
        onComplete: () => {
          setIsModalScrollable(true);
        },
      });

      tl.fromTo(
        backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.32, ease: 'power2.out' },
        0
      );

      tl.fromTo(
        card,
        {
          x: dx,
          y: dy,
          scaleX,
          scaleY,
          opacity: 0.65,
          transformOrigin: 'center center',
        },
        {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
          transformOrigin: 'center center',
          clearProps: 'transform',
        },
        0
      );

      if (content) {
        tl.fromTo(
          content,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            ease: 'power2.out',
            clearProps: 'transform',
          },
          0.14
        );
      }

      timelineRef.current = tl;
    });

    return () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
      ctx.revert();
    };
  }, [selectedProject, getSourceRect]);

  useEffect(() => {
    if (!selectedProject) return undefined;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = e => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [selectedProject, lenis, handleClose]);

  const featuredProjects = projects.slice(0, 3);
  const repoHome = githubUrl || 'https://github.com/amit8487';
  const primaryModalBtnClass =
    'rounded-full border border-transparent bg-[#FF7425] px-6 py-2.5 text-xs font-semibold tracking-widest text-black uppercase transition-colors hover:bg-[var(--theme-ink)] hover:text-[var(--theme-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]';

  return (
    <section id="projects" className="relative z-10">
      {/* Keep #work anchor compatible with Brick 1 Navbar */}
      <span
        id="work"
        className="pointer-events-none absolute top-0 left-0"
        aria-hidden="true"
      />

      <MarqueeBanner text="SELECTED SYSTEMS" arrow="↘" />

      <div className="grid w-full grid-cols-1 divide-y divide-[var(--theme-border)] border-b border-[var(--theme-border)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:[&>*:nth-child(n+3)]:border-t sm:[&>*:nth-child(n+3)]:border-[var(--theme-border)] lg:grid-cols-4 lg:[&>*:nth-child(n+3)]:border-t-0">
        {featuredProjects.map(project => {
          const isDimmed = dimmedProjectId === project.id;

          return (
            <button
              key={project.id}
              type="button"
              data-project-card={project.id}
              onClick={e => handleOpenProject(project, e)}
              data-cursor="hover"
              aria-label={`Inspect ${project.title}`}
              className={`group relative flex aspect-[3/4] cursor-pointer flex-col justify-between overflow-hidden bg-[var(--theme-surface)] p-6 text-left transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] ${isDimmed ? 'opacity-25' : 'opacity-100'
                }`}
            >
              {/* Visual Layer */}
              {project.imageUrl ? (
                <>
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="absolute inset-0 h-full w-full object-cover grayscale transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/55"
                  />
                </>
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--theme-surface)]"
                >
                  {/* Subtle #FF7425 radial glow on hover */}
                  <div
                    className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 42%, rgba(255, 116, 37, 0.16) 0%, rgba(255, 116, 37, 0.04) 45%, transparent 72%)',
                    }}
                  />
                  {/* Oversized low-opacity index numeral aligned consistently across all 3 cards */}
                  <div className="pointer-events-none absolute inset-x-0 top-[46%] flex -translate-y-1/2 justify-center">
                    <span className="font-display text-[9rem] leading-none font-extrabold tracking-tighter text-[var(--theme-watermark)] transition-colors duration-500 select-none group-hover:text-[var(--theme-watermark-hover)] md:text-[10rem]">
                      {project.index}
                    </span>
                  </div>
                </div>
              )}

              {/* Top Row: Index & Category */}
              <div className="relative z-10 flex w-full shrink-0 items-center justify-between gap-2">
                <span className="font-mono text-xs text-[var(--theme-muted)]">
                  {project.index}
                </span>
                <span className="border border-[var(--theme-border-strong)] bg-[var(--theme-tag-bg)] px-2.5 py-1 font-mono text-[10px] tracking-widest text-[var(--theme-ink)] uppercase">
                  {project.category ?? 'SYSTEMS'}
                </span>
              </div>

              {/* Floating Logo Centered Over Background Watermark (no box/border) */}
              {project.logoUrl && (
                <div className="pointer-events-none absolute inset-x-0 top-[38%] z-10 flex -translate-y-1/2 justify-center sm:top-[40%]">
                  <img
                    src={project.logoUrl}
                    alt={`${project.title} icon`}
                    className={`relative z-10 h-24 w-24 object-contain transition-all duration-300 ease-out select-none group-hover:-translate-y-1 group-hover:scale-110 group-hover:drop-shadow-[0_0_24px_rgba(255,116,37,0.35)] sm:h-28 sm:w-28 lg:h-20 lg:w-20 xl:h-28 xl:w-28 ${
                      isDark && project.id === 'heritagesetu'
                        ? 'brightness-125 drop-shadow-[0_0_12px_rgba(252,245,227,0.16)]'
                        : ''
                    }`}
                  />
                </div>
              )}

              {/* Bottom Slide-Up Hover Panel */}
              <div className="relative z-10 w-full shrink-0 border border-[var(--theme-border)] bg-[var(--theme-panel-bg)] p-5 backdrop-blur-sm transition-all duration-300 group-hover:border-[#FF7425]/60 md:translate-y-4 md:opacity-90 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                <h3 className="font-display text-lg font-extrabold tracking-tight text-[var(--theme-ink)] uppercase">
                  {project.title}
                </h3>

                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--theme-muted)]">
                  {project.summary ?? project.problemSolved}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(project.stack ?? []).slice(0, 3).map(tech => (
                    <span
                      key={tech}
                      className="border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--theme-ink-soft)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-4 font-mono text-[11px] font-semibold tracking-widest text-[var(--theme-accent-label)] uppercase">
                  INSPECT SYSTEM &#8599;
                </div>
              </div>
            </button>
          );
        })}

        {/* Column 4: VIEW ALL WORK Tile */}
        <a
          href={repoHome}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="hover"
          className="group flex aspect-[3/4] flex-col items-center justify-center bg-[var(--theme-surface-tile-alt)] p-8 text-center transition-colors duration-300 hover:bg-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425]"
        >
          <span
            aria-hidden="true"
            className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[var(--theme-border-cta)] text-xl text-[var(--theme-ink)] transition-all duration-300 group-hover:rotate-45 group-hover:border-black group-hover:text-black"
          >
            &#8599;
          </span>
          <span className="font-display text-2xl font-extrabold tracking-tight text-[var(--theme-ink)] uppercase transition-colors duration-300 group-hover:text-black">
            VIEW ALL WORK
          </span>
          <span className="mt-2 font-mono text-xs tracking-widest text-[var(--theme-muted)] uppercase transition-colors duration-300 group-hover:text-black/80">
            EXPLORE GITHUB REPOS
          </span>
        </a>
      </div>

      {/* Project Detail Modal */}
      {selectedProject &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="brick4-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              ref={backdropRef}
              aria-hidden="true"
              onClick={handleClose}
              className="absolute inset-0 bg-[var(--theme-modal-backdrop)] backdrop-blur-sm"
            />

            <div
              ref={modalCardRef}
              data-lenis-prevent
              onClick={e => e.stopPropagation()}
              className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-[var(--theme-border-strong)] bg-[var(--theme-surface)] will-change-transform"
            >
              <div
                ref={contentRef}
                className="flex max-h-[calc(90vh-2px)] min-h-0 flex-col"
              >
                {/* Non-scrolling Top Bar: Category + Pinned Close Button */}
                <div className="flex shrink-0 items-center justify-between gap-4 bg-[var(--theme-surface)] px-5 pt-3.5 pb-2 sm:px-7 sm:pt-4">
                  <div className="inline-flex min-w-0 items-center gap-2 font-mono text-xs tracking-widest text-[var(--theme-accent-label)] uppercase">
                    <span className="shrink-0">{selectedProject.index}</span>
                    <span className="shrink-0">//</span>
                    <span className="truncate">
                      {selectedProject.category ?? 'SYSTEMS'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    data-cursor="hover"
                    aria-label="Close project modal"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--theme-border-pill)] text-[var(--theme-ink)] transition-colors hover:border-[#FF7425] hover:text-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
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

                {/* Scrollable Body Container */}
                <div
                  data-lenis-prevent
                  className={`min-h-0 flex-1 overflow-x-hidden px-5 pb-4 sm:px-7 sm:pb-5 ${isModalScrollable ? 'overflow-y-auto' : 'overflow-y-hidden'
                    }`}
                >
                  <div className="flex items-center gap-3 border-b border-[var(--theme-border)] pb-3">
                    {selectedProject.logoUrl && (
                      <img
                        src={selectedProject.logoUrl}
                        alt=""
                        aria-hidden="true"
                        className={`h-8 w-8 shrink-0 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-badge)] object-contain p-1 ${
                          isDark && selectedProject.id === 'heritagesetu'
                            ? 'brightness-125'
                            : ''
                        }`}
                      />
                    )}
                    <h3
                      id="brick4-modal-title"
                      className="font-display min-w-0 flex-1 text-[clamp(1.05rem,4.4vw,2.1rem)] leading-[1.08] font-extrabold tracking-tight break-words text-[var(--theme-ink)] uppercase"
                    >
                      {selectedProject.title}
                    </h3>
                  </div>

                  <div className="mt-3.5 space-y-3 sm:mt-4 sm:space-y-3.5">
                    <div>
                      <h4 className="font-mono text-xs tracking-widest text-[var(--theme-muted)] uppercase">
                        Problem Solved
                      </h4>
                      <p className="mt-1 text-sm leading-normal text-[var(--theme-ink-90)]">
                        {selectedProject.problemSolved}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-mono text-xs tracking-widest text-[var(--theme-muted)] uppercase">
                        Architecture &amp; Highlights
                      </h4>
                      {selectedProject.architecture && (
                        <p className="mt-1 text-sm leading-normal text-[var(--theme-muted)]">
                          {selectedProject.architecture}
                        </p>
                      )}
                      <ul className="mt-1.5 space-y-1.5">
                        {(selectedProject.highlights ?? []).slice(0, 3).map(bullet => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-sm leading-normal text-[var(--theme-ink-soft)]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF7425]"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-mono text-xs tracking-widest text-[var(--theme-muted)] uppercase">
                        Tech Stack
                      </h4>
                      <div className="mt-1.5 flex flex-wrap gap-1.5 sm:gap-2">
                        {(selectedProject.stack ?? []).map(tech => (
                          <span
                            key={tech}
                            className="border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] px-2.5 py-0.5 font-mono text-xs text-[var(--theme-ink)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--theme-border)] pt-3.5 sm:mt-5 sm:pt-4">
                    <div className="flex flex-wrap items-center gap-3">
                      {selectedProject.liveUrl ? (
                        <>
                          <a
                            href={selectedProject.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="hover"
                            className={primaryModalBtnClass}
                          >
                            Live Site &#8599;
                          </a>
                          {selectedProject.githubUrl && (
                            <a
                              href={selectedProject.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cursor="hover"
                              className={`rounded-full border px-6 py-2.5 text-xs font-semibold tracking-widest uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425] ${
                                isDark
                                  ? 'border-white/20 text-[#F5F5F5] hover:border-[#FF7425] hover:text-[#FF7425]'
                                  : 'border-black/20 text-[#111111] hover:border-[#FF7425] hover:text-[#D95B14]'
                              }`}
                            >
                              GitHub Repo &#8599;
                            </a>
                          )}
                        </>
                      ) : (
                        selectedProject.githubUrl && (
                          <a
                            href={selectedProject.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="hover"
                            className={primaryModalBtnClass}
                          >
                            GitHub Repo &#8599;
                          </a>
                        )
                      )}
                    </div>

                    <span className="font-mono text-[11px] text-[var(--theme-muted)]">
                      ESC TO CLOSE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
