import { useEffect, useState } from 'react';
import { useLenis } from 'lenis/react';
import Lanyard from '@/components/Lanyard';
import { loadBadgePhoto, renderBadgeFaces } from '@/utils/lanyardBadge';

export default function About({ about }) {
  const lenis = useLenis();
  const [badgeFaces, setBadgeFaces] = useState({ frontUrl: '', backUrl: '' });

  useEffect(() => {
    if (!about) return undefined;
    let cancelled = false;

    const cardConfig = {
      name: about.badgeCard?.name ?? 'AMIT KUMAR',
      handle: about.badgeCard?.handle ?? '@amit8487',
      role: about.badgeCard?.role ?? 'BACKEND & SYSTEMS',
      serial: about.badgeCard?.serial ?? 'AK // 01',
      stack: about.badgeCard?.stack ?? 'PYTHON · FASTAPI · C++ · REDIS',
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

  return (
    <section
      id="about"
      className="relative z-10 mx-auto max-w-[1520px] border-t border-white/10 px-6 py-24 md:px-12 md:py-32 xl:px-16"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 xl:gap-16">
        {/* Left Column: Interactive 3D Lanyard Stage */}
        <div className="relative lg:col-span-5">
          <div
            aria-label={about.photoAlt ?? 'Interactive 3D identity badge'}
            className="relative h-[460px] w-full touch-pan-y overflow-hidden border border-white/10 bg-[#0A0A0A]/40 sm:h-[520px] lg:h-[600px]"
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

            <span className="pointer-events-none absolute inset-x-0 bottom-4 z-10 text-center font-mono text-[11px] tracking-widest text-[#9A9A9A] uppercase">
              {about.stageHint ?? 'DRAG OR THROW BADGE'}
            </span>
          </div>
        </div>

        {/* Right Column: Editorial About Me Content */}
        <div className="min-w-0 [container-type:inline-size] lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF7425]/40 bg-[#FF7425]/10 px-4 py-1.5 font-mono text-xs tracking-widest text-[#FF7425] uppercase">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#FF7425]"
              aria-hidden="true"
            />
            <span>{about.badgeTag ?? 'ABOUT ME'}</span>
          </div>

          <h2 className="font-display mt-6 text-[clamp(1.75rem,7.4cqw,2.75rem)] leading-[1.06] font-extrabold tracking-tight text-white uppercase lg:text-[clamp(2rem,7.4cqw,3.5rem)]">
            {about.headingPrefix ?? 'ABOUT'}{' '}
            <span className="text-outline-orange">
              {about.headingAccent ?? 'ME'}
            </span>
          </h2>

          <div className="mt-6 max-w-2xl space-y-4 text-sm leading-relaxed text-[#9A9A9A] md:text-base">
            {(about.paragraphs ?? []).map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {/* Quick Engineering Highlights Strip */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {highlights.map(item => (
              <div
                key={item.label}
                className="border border-white/10 bg-[#0E0E0E] p-4"
              >
                <div className="font-mono text-[11px] tracking-widest text-[#FF7425] uppercase">
                  {item.label}
                </div>
                <div className="mt-2 text-sm font-semibold text-white">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleViewProjects}
              data-cursor="hover"
              className="rounded-full bg-[#FF7425] px-7 py-3 text-xs font-semibold tracking-widest text-black uppercase transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
            >
              {about.primaryCtaLabel ?? 'VIEW PROJECTS'} &#8600;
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
