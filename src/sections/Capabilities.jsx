import { useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { useTheme } from '@/context/useTheme';

export default function Capabilities({ capabilities = [] }) {
  const { isDark } = useTheme();
  const rightColRef = useRef(null);
  const lenis = useLenis();
  const [hoveredId, setHoveredId] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [previewTop, setPreviewTop] = useState(0);
  const [expandedId, setExpandedId] = useState(null);

  const handleConnect = () => {
    const target = document.querySelector('#contact');
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.1, offset: -80 });
      return;
    }
    target.scrollIntoView({ behavior: 'smooth' });
  };

  const updatePreviewPosition = (e, item) => {
    setHoveredId(item.id);
    setPreviewItem(item);
    const container = rightColRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    let nextTop = 0;

    if (e?.clientY !== undefined) {
      nextTop = e.clientY - rect.top - 96;
    } else if (e?.currentTarget) {
      nextTop = e.currentTarget.offsetTop - 12;
    }

    const maxTop = Math.max(0, rect.height - 230);
    setPreviewTop(Math.max(0, Math.min(maxTop, nextTop)));
  };

  const toggleMobileRow = id => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  if (!capabilities.length) return null;

  return (
    <section
      id="capabilities"
      className="relative z-10 mx-auto max-w-[1520px] overflow-x-clip px-6 py-24 md:px-12 md:py-36 xl:px-16"
    >
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 xl:gap-14">
        {/* Left Column: Sticky Intro & CTA */}
        <div className="min-w-0 lg:sticky lg:top-28 lg:col-span-5">
          <div className="w-full min-w-0 [container-type:inline-size]">
            <h2 className="font-display text-[clamp(1.2rem,7.4cqw,2.75rem)] leading-[1.05] font-extrabold tracking-tight text-[var(--theme-ink)] uppercase lg:text-[clamp(1.9rem,7.8cqw,3.5rem)]">
              <span className="block">CORE</span>
              <span className="text-outline-orange block">ENGINEERING</span>
              <span className="block">STACK</span>
            </h2>

            <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--theme-muted)] md:text-lg">
              Focused on clean API design, algorithmic efficiency, and reliable
              data layers built for production.
            </p>

            <button
              type="button"
              onClick={handleConnect}
              data-cursor="hover"
              className="mt-8 rounded-full border border-[var(--theme-border-cta)] px-8 py-3.5 text-xs font-semibold tracking-widest text-[var(--theme-ink)] uppercase transition-all hover:border-[#FF7425] hover:bg-[#FF7425] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
            >
              LET&apos;S CONNECT &#8600;
            </button>
          </div>
        </div>

        {/* Right Column: Interactive Numbered Rows + Tilted Floating Preview */}
        <div
          ref={rightColRef}
          onMouseLeave={() => setHoveredId(null)}
          className="relative min-w-0 lg:col-span-7"
        >
          <div>
            {capabilities.map(item => {
              const isExpanded = expandedId === item.id;

              return (
                <div
                  key={item.id}
                  onMouseEnter={e => updatePreviewPosition(e, item)}
                  onMouseMove={e => updatePreviewPosition(e, item)}
                  className="group relative border-t border-[var(--theme-border)] transition-colors duration-300 last:border-b"
                >
                  <button
                    type="button"
                    data-cursor="hover"
                    aria-expanded={isExpanded}
                    onFocus={e => updatePreviewPosition(e, item)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => toggleMobileRow(item.id)}
                    className="flex w-full cursor-pointer items-start justify-between gap-6 py-8 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] md:py-10"
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                        <span className="shrink-0 font-mono text-sm text-[var(--theme-muted)] transition-colors duration-300 group-hover:text-[var(--theme-accent-label)]">
                          {item.index}
                        </span>
                        <h3 className="font-display min-w-0 text-xl leading-tight font-extrabold tracking-tight text-[var(--theme-ink)] uppercase transition-all duration-300 group-hover:translate-x-2 group-hover:text-[var(--theme-accent-label)] sm:text-2xl xl:text-[1.9rem]">
                          {item.title}
                        </h3>
                      </div>

                      <div className="mt-2 pl-8 sm:pl-10">
                        <p className="max-w-lg text-sm text-[var(--theme-muted)]">
                          {item.summary}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {(item.tags ?? []).map(tag => (
                            <span
                              key={tag}
                              className="border border-[var(--theme-border)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--theme-ink-70)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--theme-border-pill)] text-[var(--theme-ink)] transition-all duration-300 group-hover:rotate-45 group-hover:border-[#FF7425] group-hover:bg-[#FF7425] group-hover:text-black"
                    >
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="h-4 w-4"
                      >
                        <path
                          d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </button>

                  {/* Mobile / Touch Expandable Accordion Highlights */}
                  {isExpanded && (
                    <div className="mb-6 ml-8 border border-[#FF7425]/40 bg-[var(--theme-surface-elevated)] p-4 sm:ml-10 lg:hidden">
                      <div className="font-mono text-[10px] tracking-widest text-[var(--theme-accent-label)] uppercase">
                        // ARCHITECTURE FOCUS
                      </div>
                      <ul className="mt-3 space-y-2">
                        {(item.highlights ?? []).map(point => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--theme-ink-soft)]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF7425]"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Bottom Accent Sweep */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-[#FF7425] transition-transform duration-300 group-hover:scale-x-100"
                  />
                </div>
              );
            })}
          </div>

          {/* Signature Tilted Floating Preview Card (Desktop Hover) */}
          {previewItem && (
            <div
              aria-hidden="true"
              style={{ top: `${previewTop}px` }}
              className={`pointer-events-none absolute right-16 z-20 hidden w-64 rotate-[-4deg] border border-[#FF7425]/50 bg-[var(--theme-surface-elevated)] p-5 shadow-2xl transition-all duration-300 ease-out lg:block ${hoveredId
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-2 scale-95 opacity-0'
                }`}
            >
              {previewItem.previewImage ? (
                <img
                  src={previewItem.previewImage}
                  alt=""
                  className="h-44 w-full object-cover grayscale"
                />
              ) : (
                <div
                  className="relative"
                  style={{
                    backgroundImage: isDark
                      ? 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)'
                      : 'linear-gradient(rgba(17,17,17,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(17,17,17,0.04) 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                >
                  <div className="font-mono text-[10px] tracking-widest text-[var(--theme-accent-label)] uppercase">
                    // ARCHITECTURE FOCUS
                  </div>

                  <ul className="mt-3.5 space-y-2">
                    {(previewItem.highlights ?? []).map(point => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[var(--theme-ink-soft)]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF7425]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--theme-border)] pt-3 font-mono text-[10px] tracking-wider text-[var(--theme-muted)]">
                    <span>READY // PRODUCTION</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF7425]" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
