import { useEffect } from 'react';
import { useLenis } from 'lenis/react';
import { ArrowUpRightIcon, CloseIcon } from '@/components/Icons';

export default function ProjectModal({ project, onClose }) {
  const lenis = useLenis();

  useEffect(() => {
    if (!project) return undefined;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = e => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [project, lenis, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191714]/90 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        data-lenis-prevent
        onClick={e => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#475A73] bg-[#3C4344] p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#475A73]/70 pb-5">
          <div>
            <div className="inline-block rounded border border-[#8A96A7]/40 bg-[#475A73] px-2 py-0.5 font-mono text-xs text-[#E4E8EE]">
              SYSTEM // {project.index}
            </div>
            <h3
              id="project-modal-title"
              className="mt-2 text-xl font-semibold tracking-tight text-[#E4E8EE] sm:text-2xl"
            >
              {project.title}
            </h3>
            <p className="mt-1 text-sm text-[#D0D7E0]">{project.tagline}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="rounded border border-[#475A73] bg-[#191714] p-2 text-[#8A96A7] transition-colors hover:border-[#8A96A7] hover:text-[#E4E8EE]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {project.metrics.map(metric => (
            <div
              key={metric.label}
              className="rounded border border-[#475A73]/70 bg-[#191714] px-3.5 py-2.5"
            >
              <div className="font-mono text-[10px] tracking-wider text-[#8A96A7] uppercase">
                {metric.label}
              </div>
              <div className="mt-1 font-mono text-xs font-medium text-[#E4E8EE]">
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <h4 className="font-mono text-xs tracking-wider text-[#C7CFD9] uppercase">
              Problem Solved
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#E4E8EE]">
              {project.problemSolved}
            </p>
          </div>

          <div>
            <h4 className="font-mono text-xs tracking-wider text-[#C7CFD9] uppercase">
              System Architecture
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#D0D7E0]">
              {project.architecture}
            </p>
          </div>

          <div>
            <h4 className="font-mono text-xs tracking-wider text-[#C7CFD9] uppercase">
              Engineering Highlights
            </h4>
            <ul className="mt-2.5 space-y-2">
              {project.highlights.map(bullet => (
                <li
                  key={bullet}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#E4E8EE]/90"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8A96A7]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs tracking-wider text-[#C7CFD9] uppercase">
              Stack
            </h4>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {project.stack.map(tech => (
                <span
                  key={tech}
                  className="rounded border border-[#475A73] bg-[#191714] px-2.5 py-1 font-mono text-xs text-[#8A96A7]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#475A73]/70 pt-5">
          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#8A96A7]/40 bg-[#475A73] px-4 py-2 font-mono text-xs font-medium text-[#E4E8EE] transition-colors hover:bg-[#191714]"
              >
                <span>Source Repository</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#8A96A7] bg-[#191714] px-4 py-2 font-mono text-xs font-medium text-[#E4E8EE] transition-colors hover:bg-[#475A73]"
              >
                <span>Live Deployment</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-xs text-[#C7CFD9] transition-colors hover:text-[#E4E8EE]"
          >
            [ ESC to close ]
          </button>
        </div>
      </div>
    </div>
  );
}
