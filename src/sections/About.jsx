import { useEffect, useState } from 'react';
import { useLenis } from 'lenis/react';
import Lanyard from '@/components/Lanyard';
import { loadBadgePhoto, renderBadgeFaces } from '@/utils/lanyardBadge';
import BorderGlow from '../components/BorderGlow';
import { useTheme } from '@/context/useTheme';

const HIGHLIGHT_GLOW_PROPS = {
  borderRadius: 10,
  glowColor: '22 100% 57%',
  colors: ['#FF7425', '#FFB36B', '#FF5500'],
  glowRadius: 28,
  glowIntensity: 0.85,
  coneSpread: 25,
  edgeSensitivity: 28,
};

export default function About({ about }) {
  const { isDark } = useTheme();
  const lenis = useLenis();
  const [badgeFaces, setBadgeFaces] = useState({ frontUrl: '', backUrl: '' });

  useEffect(() => {
    if (!about) return undefined;
    let cancelled = false;

    const cardConfig = {
      name: about.badgeCard?.name ?? 'AMIT KUMAR',
      handle: about.badgeCard?.handle ?? '@amit8487',
      role: about.badgeCard?.role ?? 'BACKEND & SYSTEMS',
      serial: about.badgeCard?.serial ?? 'AMIT PAL',
      stack: about.badgeCard?.stack ?? 'PYTHON · FASTAPI · C++ · DSA',
      location: about.badgeCard?.location ?? 'INDIA (IST / UTC+5:30)',
    };

    const hydrateBadge = async () => {
      await Promise.resolve();
      if (cancelled) return;
      setBadgeFaces(renderBadgeFaces({ ...cardConfig, photo: null }));

      const photoPromise = loadBadgePhoto(about.photoUrl);
      const fontsPromise =
        document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();
      const [photo] = await Promise.all([photoPromise, fontsPromise]);
      if (cancelled) return;
      setBadgeFaces(renderBadgeFaces({ ...cardConfig, photo }));
    };

    hydrateBadge();
    return () => {
      cancelled = true;
    };
  }, [about]);

  if (!about) return null;

  const handleViewProjects = () => {
    const target =
      document.querySelector('#projects') || document.querySelector('#work');
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.1, offset: -80 });
      return;
    }
    target.scrollIntoView({ behavior: 'smooth' });
  };

  const highlights = about.highlights ?? [];
  const highlightGlowProps = {
    ...HIGHLIGHT_GLOW_PROPS,
    backgroundColor: isDark ? '#0E0E0E' : '#F4EAD2',
    fillOpacity: isDark ? 0.35 : 0.25,
  };

  return (
    <section
      id="about"
      className="relative z-10 mx-auto max-w-[1520px] border-t border-[var(--theme-border)] px-6 py-24 md:px-12 md:py-32 xl:px-16"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 xl:gap-16">
        {/* Left Column: Interactive 3D Lanyard Stage */}
        <div className="relative lg:col-span-5">
          <div
            aria-label={about.photoAlt ?? 'Interactive 3D identity badge'}
            className="relative h-[460px] w-full touch-pan-y overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface-stage)] sm:h-[520px] lg:h-[600px]"
          >
            {/* Subtle corner grid aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(255, 116, 37, 0.08) 0%, transparent 65%)',
              }}
            />

            <Lanyard
              frontImage={badgeFaces.frontUrl}
              backImage={badgeFaces.backUrl}
              imageFit="cover"
              cardColor="#0B0B0D"
              orientation="portrait"
              finish="glossy"
              cornerRadius={0.22}
              size={0.6}
              anchor="center"
              strapLength={0.48}
              strapColor="#111111"
              strapWidth={0.65}
              metal="silver"
              breeze={0.45}
              interactive
              intro
              maxDpr={1.5}
              className="h-full w-full"
            />

            <span className="pointer-events-none absolute inset-x-0 bottom-4 z-10 text-center font-mono text-[11px] tracking-widest text-[var(--theme-muted)] uppercase">
              {about.stageHint ?? 'DRAG OR THROW BADGE'}
            </span>
          </div>
        </div>

        {/* Right Column: Editorial About Me Content */}
        <div className="min-w-0 overflow-visible [container-type:inline-size] lg:col-span-7">
          <h2 className="font-display text-[clamp(1.75rem,7.4cqw,2.75rem)] leading-[1.06] font-extrabold tracking-tight text-[var(--theme-ink)] uppercase lg:text-[clamp(2rem,7.4cqw,3.5rem)]">
            {about.headingPrefix ?? 'ABOUT'}{' '}
            <span className="text-outline-orange">
              {about.headingAccent ?? 'ME'}
            </span>
          </h2>

          <div className="mt-6 max-w-2xl space-y-4 text-sm leading-relaxed text-[var(--theme-muted)] md:text-base">
            {(about.paragraphs ?? []).map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {/* Quick Engineering Highlights Strip */}
          <div className="mt-8 grid grid-cols-1 gap-4 overflow-visible sm:grid-cols-3">
            {highlights.map(item => (
              <BorderGlow
                key={item.label}
                {...highlightGlowProps}
                className="h-full"
              >
                <div className="flex h-full flex-col justify-between p-4">
                  <div className="font-mono text-[11px] tracking-widest text-[var(--theme-accent-label)] uppercase">
                    {item.label}
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[var(--theme-ink)]">
                    {item.value}
                  </div>
                </div>
              </BorderGlow>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleViewProjects}
              data-cursor="hover"
              className="rounded-full bg-[#FF7425] px-7 py-3 text-xs font-semibold tracking-widest text-black uppercase transition-colors hover:bg-[var(--theme-ink)] hover:text-[var(--theme-bg)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
            >
              {about.primaryCtaLabel ?? 'VIEW PROJECTS'} &#8600;
            </button>

            <a
              href={about.resumeUrl ?? '/Amit_Kumar_Resume.pdf'}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="hover"
              className="rounded-full border border-[var(--theme-border-cta)] px-7 py-3 text-xs font-semibold tracking-widest text-[var(--theme-ink)] uppercase transition-colors hover:border-[#FF7425] hover:text-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
            >
              {about.secondaryCtaLabel ?? 'RESUME PDF'} &#8599;
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
