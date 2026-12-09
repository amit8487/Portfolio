import { useEffect, useState } from 'react';
import { useLenis } from 'lenis/react';
import MarqueeBanner from '@/components/MarqueeBanner';

export default function Projects({ projects = [], githubUrl }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!selectedProject) return undefined;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = e => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [selectedProject, lenis]);

  const featuredProjects = projects.slice(0, 3);
  const repoHome = githubUrl || 'https://github.com/amit8487';

  return (
    <section id="projects" className="relative z-10">
      {/* Keep #work anchor compatible with Brick 1 Navbar */}
      <span
        id="work"
        className="pointer-events-none absolute top-0 left-0"
        aria-hidden="true"
      />

      <MarqueeBanner text="SELECTED SYSTEMS" arrow="↘" />

      <div className="grid w-full grid-cols-1 divide-y divide-white/10 border-b border-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:[&>*:nth-child(n+3)]:border-t sm:[&>*:nth-child(n+3)]:border-white/10 lg:grid-cols-4 lg:[&>*:nth-child(n+3)]:border-t-0">
        {featuredProjects.map(project => (
          <button
            key={project.id}
            type="button"
            onClick={() => setSelectedProject(project)}
            data-cursor="hover"
            aria-label={`Inspect ${project.title}`}
            className="group relative flex aspect-[3/4] cursor-pointer flex-col justify-between overflow-hidden bg-[#0E0E0E] p-6 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425]"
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
                className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0E0E0E]"
              >
                {/* Faint architectural grid */}
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
                    backgroundSize: '36px 36px',
                  }}
                />
                {/* Subtle #FF7425 radial glow on hover */}
                <div
                  className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 42%, rgba(255, 116, 37, 0.16) 0%, rgba(255, 116, 37, 0.04) 45%, transparent 72%)',
                  }}
                />
                {/* Oversized low-opacity index numeral */}
                <div className="flex h-full w-full items-center justify-center">
                  <span className="font-display text-[9rem] font-extrabold tracking-tighter text-white/[0.04] transition-colors duration-500 select-none group-hover:text-[#FF7425]/15 md:text-[10rem]">
                    {project.index}
                  </span>
                </div>
              </div>
            )}

            {/* Top Row: Index & Category */}
            <div className="relative z-10 flex w-full items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#9A9A9A]">
                {project.index}
              </span>
              <span className="border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[10px] tracking-widest text-white uppercase">
                {project.category ?? 'SYSTEMS'}
              </span>
            </div>

            {/* Bottom Slide-Up Hover Panel */}
            <div className="relative z-10 w-full border border-white/10 bg-black/85 p-5 backdrop-blur-sm transition-all duration-300 group-hover:border-[#FF7425]/60 md:translate-y-4 md:opacity-90 md:group-hover:translate-y-0 md:group-hover:opacity-100">
              <h3 className="font-display text-lg font-extrabold tracking-tight text-white uppercase">
                {project.title}
              </h3>

              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9A9A9A]">
                {project.summary ?? project.problemSolved}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {(project.stack ?? []).slice(0, 3).map(tech => (
                  <span
                    key={tech}
                    className="border border-white/10 bg-[#0E0E0E] px-2 py-0.5 font-mono text-[10px] text-white/80"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-4 font-mono text-[11px] font-semibold tracking-widest text-[#FF7425] uppercase">
                INSPECT SYSTEM &#8599;
              </div>
            </div>
          </button>
        ))}

        {/* Column 4: VIEW ALL WORK Tile */}
        <a
          href={repoHome}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="hover"
          className="group flex aspect-[3/4] flex-col items-center justify-center bg-[#0A0A0A] p-8 text-center transition-colors duration-300 hover:bg-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425]"
        >
          <span
            aria-hidden="true"
            className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-white/25 text-xl text-white transition-all duration-300 group-hover:rotate-45 group-hover:border-black group-hover:text-black"
          >
            &#8599;
          </span>
          <span className="font-display text-2xl font-extrabold tracking-tight text-white uppercase transition-colors duration-300 group-hover:text-black">
            VIEW ALL WORK
          </span>
          <span className="mt-2 font-mono text-xs tracking-widest text-[#9A9A9A] uppercase transition-colors duration-300 group-hover:text-black/80">
            EXPLORE GITHUB REPOS
          </span>
        </a>
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="brick4-modal-title"
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            data-lenis-prevent
            onClick={e => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-white/15 bg-[#0E0E0E] p-6 md:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-[#FF7425] uppercase">
                  <span>{selectedProject.index}</span>
                  <span>//</span>
                  <span>{selectedProject.category ?? 'SYSTEMS'}</span>
                </div>
                <h3
                  id="brick4-modal-title"
                  className="font-display mt-2 text-2xl font-extrabold tracking-tight text-white uppercase sm:text-3xl"
                >
                  {selectedProject.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                data-cursor="hover"
                aria-label="Close project modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-[#FF7425] hover:text-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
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

            <div className="mt-6 space-y-6">
              <div>
                <h4 className="font-mono text-xs tracking-widest text-[#9A9A9A] uppercase">
                  Problem Solved
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-white/90">
                  {selectedProject.problemSolved}
                </p>
              </div>

              <div>
                <h4 className="font-mono text-xs tracking-widest text-[#9A9A9A] uppercase">
                  Architecture &amp; Highlights
                </h4>
                {selectedProject.architecture && (
                  <p className="mt-2 text-sm leading-relaxed text-[#9A9A9A]">
                    {selectedProject.architecture}
                  </p>
                )}
                <ul className="mt-3 space-y-2.5">
                  {(selectedProject.highlights ?? []).slice(0, 3).map(bullet => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-white/85"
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
                <h4 className="font-mono text-xs tracking-widest text-[#9A9A9A] uppercase">
                  Tech Stack
                </h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(selectedProject.stack ?? []).map(tech => (
                    <span
                      key={tech}
                      className="border border-white/15 bg-black px-3 py-1 font-mono text-xs text-white"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div className="flex flex-wrap items-center gap-3">
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="hover"
                    className="rounded-full bg-[#FF7425] px-6 py-2.5 text-xs font-semibold tracking-widest text-black uppercase transition-colors hover:bg-white"
                  >
                    GitHub Repo &#8599;
                  </a>
                )}
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="hover"
                    className="rounded-full border border-white/25 px-6 py-2.5 text-xs font-semibold tracking-widest text-white uppercase transition-colors hover:border-[#FF7425] hover:text-[#FF7425]"
                  >
                    Live Demo &#8599;
                  </a>
                )}
              </div>

              <span className="font-mono text-[11px] text-[#9A9A9A]">
                ESC TO CLOSE
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
