const REPEAT_INDICES = [0, 1, 2, 3];

export default function MarqueeBanner({
  text,
  outlined,
  arrow = '↘',
  speed = 22,
}) {
  const renderTrack = keyPrefix => (
    <div
      style={{ animation: `marquee ${speed}s linear infinite` }}
      className="flex shrink-0 items-center group-hover:[animation-play-state:paused] motion-reduce:[animation:none]"
    >
      {REPEAT_INDICES.map(idx => {
        const useOutline =
          outlined !== undefined ? outlined : idx % 2 === 1;
        return (
          <div key={`${keyPrefix}-${idx}`} className="flex shrink-0 items-center">
            <span
              className={`font-display text-5xl font-extrabold tracking-tight uppercase sm:text-7xl md:text-8xl ${
                useOutline ? 'text-outline-orange' : 'text-[var(--theme-ink)]'
              }`}
            >
              {text}
            </span>
            <span
              aria-hidden="true"
              className="font-display mx-6 text-4xl font-extrabold text-[#FF7425] sm:text-6xl md:mx-10 md:text-7xl"
            >
              {arrow}
            </span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      aria-label={text}
      className="group flex overflow-hidden border-y border-[var(--theme-border)] bg-[var(--theme-bg)] py-6 select-none md:py-8"
    >
      {renderTrack('a')}
      <div aria-hidden="true" className="flex shrink-0 items-center">
        {renderTrack('b')}
      </div>
    </div>
  );
}
