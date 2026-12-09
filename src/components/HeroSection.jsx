import SplitText from '@/components/SplitText';
import { ArrowUpRightIcon } from '@/components/Icons';

export default function HeroSection({ profile }) {
  if (!profile) return null;

  const actionLinks = [
    { label: 'GitHub', href: profile.links.github, external: true, primary: true },
    { label: 'LeetCode', href: profile.links.leetcode, external: true },
    { label: 'LinkedIn', href: profile.links.linkedin, external: true },
    { label: 'Resume PDF', href: profile.links.resume, external: true },
  ];

  return (
    <section
      id="hero"
      className="relative flex min-h-[min(100svh,900px)] items-center overflow-hidden border-b border-[#3C4344] pt-20 pb-24"
    >
      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8">
        <div className="mb-6 flex items-center gap-3 font-mono text-xs tracking-wider text-[#8A96A7] uppercase">
          <span className="rounded border border-[#8A96A7]/40 bg-[#475A73] px-2 py-0.5 text-[11px] font-semibold text-[#E4E8EE]">
            01
          </span>
          <span className="h-px w-6 bg-[#475A73]" aria-hidden="true" />
          <span>SYSTEMS PORTFOLIO</span>
        </div>

        <SplitText
          text={profile.name}
          tag="h1"
          trigger="load"
          textAlign="left"
          splitType="chars"
          effect="rise"
          mask={true}
          delay={26}
          duration={0.65}
          className="text-4xl font-semibold tracking-tight text-[#E4E8EE] sm:text-6xl"
        />

        <p className="mt-4 text-lg font-medium text-[#8A96A7] sm:text-xl">
          {profile.role}
        </p>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#E4E8EE]/90">
          {profile.positioning}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Core technical stack">
          {profile.stackSummary.map(tech => (
            <span
              key={tech}
              className="rounded border border-[#475A73]/70 bg-[#3C4344] px-2.5 py-1 font-mono text-xs text-[#E4E8EE]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          {actionLinks.map(item => (
            <a
              key={item.label}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              className={`group inline-flex items-center gap-2 rounded-md border px-4 py-2.5 font-mono text-xs font-medium transition-colors ${
                item.primary
                  ? 'border-[#8A96A7]/50 bg-[#475A73] text-[#E4E8EE] hover:border-[#8A96A7] hover:bg-[#3C4344]'
                  : 'border-[#475A73]/70 bg-[#3C4344] text-[#E4E8EE] hover:border-[#8A96A7] hover:bg-[#475A73]'
              }`}
            >
              <span>{item.label}</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5 text-[#8A96A7] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E4E8EE]" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
