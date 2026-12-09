import SpotlightCard from '@/components/SpotlightCard';
import { ArrowUpRightIcon } from '@/components/Icons';

export default function ProjectsSection({ projects, onSelectProject }) {
  return (
    <section
      id="work"
      className="border-b border-[#3C4344] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-3 font-mono text-xs tracking-wider text-[#8A96A7] uppercase">
              <span className="rounded border border-[#8A96A7]/40 bg-[#475A73] px-2 py-0.5 text-[11px] font-semibold text-[#E4E8EE]">
                02
              </span>
              <span className="h-px w-6 bg-[#475A73]" aria-hidden="true" />
              <span>SELECTED SYSTEMS</span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#E4E8EE] sm:text-3xl">
              Backend &amp; Infrastructure Builds
            </h2>
          </div>
          <p className="font-mono text-xs text-[#8A96A7]">
            Click any card for architecture breakdown
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {projects.map(project => (
            <SpotlightCard
              key={project.id}
              theme="dark"
              spotlightColor="#8A96A7"
              intensity={0.12}
              borderGlow={0.8}
              softness={0.8}
              spotlightSize={220}
              flare={false}
              role="button"
              tabIndex={0}
              aria-label={`Open architecture details for ${project.title}`}
              onClick={() => onSelectProject(project)}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProject(project);
                }
              }}
              className="group flex h-full cursor-pointer flex-col justify-between !rounded-lg !p-6 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A96A7]"
              style={{
                '--spotlight-card-surface': '#3C4344',
                '--spotlight-card-border': '#475A73',
                '--spotlight-card-shadow': 'none',
              }}
            >
              <div>
                <div className="mb-4 flex items-center justify-between font-mono text-xs">
                  <span className="rounded border border-[#8A96A7]/40 bg-[#475A73] px-2 py-0.5 text-[#E4E8EE]">
                    {project.index}
                  </span>
                  <span className="text-[#C7CFD9] transition-colors group-hover:text-[#E4E8EE]">
                    [ INSPECT ]
                  </span>
                </div>

                <h3 className="text-lg font-semibold tracking-tight text-[#E4E8EE]">
                  {project.title}
                </h3>

                <div className="mt-4 border-t border-[#475A73]/60 pt-4">
                  <p className="font-mono text-[11px] tracking-wider text-[#C7CFD9] uppercase">
                    Problem Solved
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E4E8EE]/90">
                    {project.problemSolved}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="font-mono text-[11px] tracking-wider text-[#C7CFD9] uppercase">
                    Architecture &amp; Stack
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#D0D7E0]">
                    {project.architecture}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.stack.map(item => (
                      <span
                        key={item}
                        className="rounded border border-[#475A73]/80 bg-[#191714] px-2 py-0.5 font-mono text-[11px] text-[#8A96A7]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#475A73]/60 pt-4 font-mono text-xs">
                <div className="flex items-center gap-4">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[#E4E8EE] transition-colors hover:text-[#8A96A7]"
                    >
                      <span>GitHub</span>
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[#E4E8EE] transition-colors hover:text-[#8A96A7]"
                    >
                      <span>Live</span>
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    onSelectProject(project);
                  }}
                  className="text-[#C7CFD9] transition-colors group-hover:text-[#E4E8EE]"
                >
                  Details &rarr;
                </button>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
