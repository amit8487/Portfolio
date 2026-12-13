import { useEffect, useRef, useState } from 'react';
import BorderGlow from '@/components/BorderGlow';
import MarqueeBanner from '@/components/MarqueeBanner';
import SpotlightCard from '@/components/SpotlightCard';
import { useTheme } from '@/context/useTheme';
import {
  extractLeetCodeUsername,
  FALLBACK_LEETCODE_STATS,
  fetchLeetCodeStats,
} from '@/services/leetcode';
import {
  extractGitHubUsername,
  FALLBACK_GITHUB_STATS,
  fetchGitHubStats,
  getRecentHeatmapCells,
} from '@/services/github';

const CURRENT_YEAR = new Date().getFullYear();

function LinkedInMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-7 w-7 sm:h-8 sm:w-8"
      aria-hidden="true"
    >
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.45 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-7 w-7 sm:h-8 sm:w-8"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

function LeetCodeMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-7 w-7 sm:h-8 sm:w-8"
      aria-hidden="true"
    >
      <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
    </svg>
  );
}

function MailMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="h-7 w-7 sm:h-8 sm:w-8"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path
        d="M3.5 6.5L12 13L20.5 6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ResumeMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="h-7 w-7 sm:h-8 sm:w-8"
      aria-hidden="true"
    >
      <path
        d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-5-5Z"
        strokeLinejoin="round"
      />
      <path
        d="M14 2v5h5M12 11v6M9.5 14.5L12 17l2.5-2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExternalLinkIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-5 w-5 text-[var(--theme-icon-muted)] transition-all duration-200 group-hover:text-[#FF7425] motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-reduce:transition-none ${className}`}
      aria-hidden="true"
    >
      <path d="M15 11.2V15a1.8 1.8 0 0 1-1.8 1.8H5A1.8 1.8 0 0 1 3.2 15V6.8A1.8 1.8 0 0 1 5 5h3.8" />
      <path d="M12 3.2h4.8V8" />
      <path d="M9.5 10.5L16.8 3.2" />
    </svg>
  );
}

const CARD_ICONS = {
  linkedin: <LinkedInMark />,
  github: <GitHubMark />,
  leetcode: <LeetCodeMark />,
  email: <MailMark />,
  resume: <ResumeMark />,
};

const DEFAULT_CONTACT_CARDS = [
  {
    id: 'linkedin',
    microLabel: 'PLATFORM',
    title: 'LinkedIn',
    handlePill: 'in/amit1608',
    ctaLabel: 'Connect on LinkedIn',
    hrefKey: 'linkedin',
  },
  {
    id: 'github',
    microLabel: 'CODE & OSS',
    title: 'GitHub',
    handlePill: '@amit8487',
    ctaLabel: 'Explore GitHub',
    hrefKey: 'github',
  },
  {
    id: 'leetcode',
    microLabel: 'ALGORITHMS',
    title: 'LeetCode',
    handlePill: '@amit8487',
    ctaLabel: 'View LeetCode',
    hrefKey: 'leetcode',
  },
  {
    id: 'email',
    type: 'email',
    microLabel: 'DIRECT INBOX',
    title: 'Email',
    handlePill: 'amitpal8487@gmail.com',
    ctaLabel: 'Copy Email',
    copiedLabel: 'Copied ✓',
  },
  {
    id: 'resume',
    microLabel: 'CURRICULUM VITAE',
    title: 'Resume PDF',
    handlePill: 'PDF',
    ctaLabel: 'Download Resume',
    hrefKey: 'resume',
  },
];

function ContactCardInner({
  card,
  icon,
  highlighted = false,
  actionControl,
  utilityControl,
  interactiveHint = null,
}) {
  return (
    <div className="flex h-full flex-col justify-between">
      {/* Top Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2 lg:gap-3">
        <div className="flex min-w-0 items-center gap-3 lg:gap-3.5">
          <span
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300 motion-reduce:transition-none sm:h-16 sm:w-16 ${highlighted
              ? 'border-[#FF7425] bg-[#FF7425] text-black shadow-[0_0_24px_rgba(255,116,37,0.35)] motion-safe:scale-105'
              : 'border-[var(--theme-border-strong)] bg-[var(--theme-surface-badge)] text-[var(--theme-ink)] group-hover:border-[#FF7425] group-hover:bg-[#FF7425] group-hover:text-black group-hover:shadow-[0_0_24px_rgba(255,116,37,0.35)] motion-safe:group-hover:scale-105'
              }`}
          >
            {icon}
          </span>

          <div className="min-w-0">
            <div className="font-mono text-[10px] tracking-widest text-[var(--theme-muted)] uppercase">
              {card.microLabel}
            </div>
            <div className="mt-0.5 text-xl leading-tight font-extrabold text-[var(--theme-ink)]">
              {card.title}
            </div>
          </div>
        </div>

        <span className="max-w-full rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-[var(--theme-muted)] transition-colors group-hover:border-[#FF7425]/40 group-hover:text-[var(--theme-ink)] lg:px-3">
          {card.handlePill}
        </span>
      </div>

      <div>
        {interactiveHint ? (
          <>
            {interactiveHint}
            <div className="mb-4 border-t border-[var(--theme-border)]" />
          </>
        ) : (
          <div className="my-5 border-t border-[var(--theme-border)]" />
        )}

        {/* Bottom Action Row */}
        <div className="flex items-center justify-between gap-4">
          {actionControl}
          {utilityControl}
        </div>
      </div>
    </div>
  );
}

const CONTACT_GLOW_PROPS = {
  backgroundColor: '#0E0E0E',
  borderRadius: 16,
  glowColor: '22 100% 57%',
  colors: ['#FF7425', '#FFB36B', '#FF5500'],
  glowRadius: 32,
  glowIntensity: 0.85,
  coneSpread: 25,
  edgeSensitivity: 28,
  fillOpacity: 0.35,
};

const FLIP_BORDER_GLOW_CLASS =
  'group h-full [&>.border-glow-inner]:h-full [&>.border-glow-inner]:overflow-hidden [&>.border-glow-inner]:rounded-[15px]';

const SPOTLIGHT_PROPS = {
  spotlightColor: 'rgba(255, 116, 37, 0.22)',
  intensity: 1,
  borderGlow: 0,
  spotlightSize: 260,
  softness: 0.72,
  style: {
    '--spotlight-card-surface': 'transparent',
    '--spotlight-card-border': 'transparent',
    '--spotlight-card-shadow': 'none',
  },
};

function LeetCodeFlipCard({
  card,
  icon,
  ctaButtonClass,
  glowProps,
  spotlightProps,
}) {
  const username = extractLeetCodeUsername(card.href);
  const [isFlipped, setIsFlipped] = useState(false);
  const [stats, setStats] = useState(null);
  const mountedRef = useRef(true);
  const isLoading = stats === null;

  useEffect(() => {
    mountedRef.current = true;
    let active = true;
    fetchLeetCodeStats(username).then(result => {
      if (!active || !mountedRef.current) return;
      setStats(result);
    });
    return () => {
      active = false;
      mountedRef.current = false;
    };
  }, [username]);

  const handleFlipToggle = nextState => {
    setIsFlipped(prev => {
      const target = typeof nextState === 'boolean' ? nextState : !prev;
      if (target && !stats) {
        fetchLeetCodeStats(username).then(result => {
          if (!mountedRef.current) return;
          setStats(result);
        });
      }
      return target;
    });
  };

  const handleCardKeyDown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleFlipToggle();
    } else if (e.key === 'Escape' && isFlipped) {
      e.preventDefault();
      handleFlipToggle(false);
    }
  };

  const resolvedStats = stats ?? FALLBACK_LEETCODE_STATS;
  const solvedBreakdown =
    resolvedStats.easySolved !== null &&
      resolvedStats.mediumSolved !== null &&
      resolvedStats.hardSolved !== null
      ? `${resolvedStats.easySolved}E/${resolvedStats.mediumSolved}M/${resolvedStats.hardSolved}H`
      : 'ALGORITHMS';
  const ratingText =
    typeof resolvedStats.contestRating === 'number'
      ? String(resolvedStats.contestRating)
      : '—';
  const rankingText =
    typeof resolvedStats.ranking === 'number'
      ? `#${resolvedStats.ranking.toLocaleString('en-US')}`
      : '—';

  return (
    <div
      data-leetcode-flip-card
      data-flipped={isFlipped ? 'true' : 'false'}
      className="h-full overflow-visible perspective-[1200px] transition-transform duration-300 ease-out motion-safe:hover:-translate-y-1.5 motion-reduce:transition-none"
    >
      <div
        className={`relative h-full w-full overflow-visible transition-transform duration-500 ease-out [transform-style:preserve-3d] motion-reduce:transition-none motion-reduce:[transform:none] ${isFlipped ? '[transform:rotateY(180deg)]' : '[transform:rotateY(0deg)]'
          }`}
      >
        {/* Front Face */}
        <div
          aria-hidden={isFlipped}
          className={`h-full overflow-visible [backface-visibility:hidden] [transform:rotateY(0deg)] motion-reduce:[transform:none] ${isFlipped
            ? 'pointer-events-none motion-reduce:hidden'
            : 'pointer-events-auto'
            }`}
        >
          <BorderGlow {...glowProps} className={FLIP_BORDER_GLOW_CLASS}>
            <SpotlightCard
              {...spotlightProps}
              className="h-full !rounded-[15px] !p-0"
            >
              <div
                role="button"
                tabIndex={isFlipped ? -1 : 0}
                aria-pressed={isFlipped}
                aria-label="LeetCode card. Tap or press Enter to view live stats."
                data-cursor="hover"
                onClick={() => handleFlipToggle(true)}
                onKeyDown={handleCardKeyDown}
                className="flex h-full cursor-pointer flex-col justify-between rounded-[15px] p-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] sm:p-6"
              >
              <ContactCardInner
                card={card}
                icon={icon}
                interactiveHint={
                  <div className="mt-2.5 mb-2 flex items-center justify-between font-mono text-[10px] tracking-widest text-[var(--theme-muted)] uppercase transition-colors group-hover:text-[var(--theme-accent-label)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#FF7425]"
                      />
                      <span>TAP CARD FOR LIVE STATS</span>
                    </span>
                    <span aria-hidden="true">&#8635;</span>
                  </div>
                }
                actionControl={
                  <a
                    href={card.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isFlipped ? -1 : 0}
                    data-cursor="hover"
                    onClick={e => e.stopPropagation()}
                    className={ctaButtonClass}
                  >
                    <span>{card.ctaLabel}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 motion-safe:group-hover/btn:translate-x-1 motion-reduce:transition-none"
                    >
                      &rarr;
                    </span>
                  </a>
                }
                utilityControl={
                  <a
                    href={card.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isFlipped ? -1 : 0}
                    data-cursor="hover"
                    aria-label="Open LeetCode profile in new tab"
                    onClick={e => e.stopPropagation()}
                    className="group/lc shrink-0 rounded p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
                  >
                    <ExternalLinkIcon className="group-hover/lc:text-[#FF7425] motion-safe:group-hover/lc:translate-x-0.5 motion-safe:group-hover/lc:-translate-y-0.5" />
                  </a>
                }
              />
              </div>
            </SpotlightCard>
          </BorderGlow>
        </div>

        {/* Back Face (Live LeetCode Stats) */}
        <div
          aria-hidden={!isFlipped}
          className={`absolute inset-0 h-full overflow-visible [backface-visibility:hidden] [transform:rotateY(180deg)] motion-reduce:[transform:none] ${isFlipped
            ? 'pointer-events-auto'
            : 'pointer-events-none motion-reduce:hidden'
            }`}
        >
          <BorderGlow {...glowProps} className={FLIP_BORDER_GLOW_CLASS}>
            <SpotlightCard
              {...spotlightProps}
              className="h-full !rounded-[15px] !p-0"
            >
              <div
                role="button"
                tabIndex={isFlipped ? 0 : -1}
                aria-label="LeetCode live stats. Tap or press Escape to flip back."
                data-cursor="hover"
                onClick={() => handleFlipToggle(false)}
                onKeyDown={handleCardKeyDown}
                className="flex h-full cursor-pointer flex-col justify-between rounded-[15px] p-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] sm:p-6"
              >
              {/* Top Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] tracking-widest uppercase">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#FF7425] motion-reduce:animate-none"
                  />
                  <span className="font-semibold text-[var(--theme-accent-label)]">
                    LIVE STATS
                  </span>
                  <span className="truncate text-[var(--theme-muted)]">@{username}</span>
                </div>

                <button
                  type="button"
                  tabIndex={isFlipped ? 0 : -1}
                  data-cursor="hover"
                  aria-label="Flip back to LeetCode card front"
                  onClick={e => {
                    e.stopPropagation();
                    handleFlipToggle(false);
                  }}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--theme-border-strong)] bg-[var(--theme-surface-subtle)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--theme-ink-soft)] transition-colors hover:border-[#FF7425] hover:text-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
                >
                  <span aria-hidden="true">&#8634;</span>
                  <span>Back</span>
                </button>
              </div>

              {/* 3-Column Live Stats Grid */}
              <div className="my-2 grid grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)_minmax(0,1.25fr)] gap-1.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-stat-box-bg)] px-2 py-2 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,0.98fr)_minmax(0,1.27fr)] sm:gap-2 sm:px-2.5 sm:py-2.5">
                <div className="min-w-0 pr-1 sm:pr-0">
                  <div className="font-mono text-[9px] tracking-widest whitespace-nowrap text-[var(--theme-muted)] uppercase">
                    SOLVED
                  </div>
                  {isLoading ? (
                    <div className="mt-1.5 h-5 w-11 animate-pulse rounded bg-[var(--theme-border)] motion-reduce:animate-none" />
                  ) : (
                    <div className="font-display mt-0.5 text-[clamp(0.75rem,3.4vw,1.1rem)] leading-tight font-extrabold whitespace-nowrap text-[var(--theme-ink)] tabular-nums sm:text-xl">
                      {resolvedStats.totalSolvedLabel}
                    </div>
                  )}
                  <div className="mt-0.5 font-mono text-[8.5px] whitespace-nowrap text-[var(--theme-muted)] sm:text-[9px]">
                    {solvedBreakdown}
                  </div>
                </div>

                <div className="min-w-0 border-l border-[var(--theme-border)] pr-1 pl-1.5 sm:pr-0 sm:pl-2">
                  <div className="font-mono text-[9px] tracking-widest whitespace-nowrap text-[var(--theme-muted)] uppercase">
                    RATING
                  </div>
                  {isLoading ? (
                    <div className="mt-1.5 h-5 w-10 animate-pulse rounded bg-[var(--theme-border)] motion-reduce:animate-none" />
                  ) : (
                    <div className="font-display mt-0.5 text-[clamp(0.75rem,3.4vw,1.1rem)] leading-tight font-extrabold whitespace-nowrap text-[var(--theme-accent-label)] tabular-nums sm:text-xl">
                      {ratingText}
                    </div>
                  )}
                  <div className="mt-0.5 font-mono text-[8.5px] whitespace-nowrap text-[var(--theme-muted)] uppercase sm:text-[9px]">
                    CONTEST
                  </div>
                </div>

                <div className="min-w-0 border-l border-[var(--theme-border)] pl-1.5 sm:pl-2">
                  <div className="font-mono text-[9px] tracking-widest whitespace-nowrap text-[var(--theme-muted)] uppercase">
                    RANKING
                  </div>
                  {isLoading ? (
                    <div className="mt-1.5 h-5 w-14 animate-pulse rounded bg-[var(--theme-border)] motion-reduce:animate-none" />
                  ) : (
                    <div className="font-display mt-0.5 text-[clamp(0.7rem,3.1vw,1rem)] leading-tight font-extrabold tracking-tight whitespace-nowrap text-[var(--theme-ink)] tabular-nums sm:mt-1 sm:text-[13px] lg:text-sm">
                      {rankingText}
                    </div>
                  )}
                  <div className="mt-0.5 font-mono text-[8.5px] whitespace-nowrap text-[var(--theme-muted)] uppercase sm:mt-1 sm:text-[9px]">
                    GLOBAL
                  </div>
                </div>
              </div>

              {/* Bottom Action Row */}
              <div className="flex items-center justify-between gap-3">
                <a
                  href={card.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={isFlipped ? 0 : -1}
                  data-cursor="hover"
                  onClick={e => e.stopPropagation()}
                  className={ctaButtonClass}
                >
                  <span>Visit LeetCode</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 motion-safe:group-hover/btn:translate-x-1 motion-reduce:transition-none"
                  >
                    &rarr;
                  </span>
                </a>

                <span
                  aria-hidden="true"
                  className="font-mono text-[10px] tracking-widest text-[var(--theme-muted-dim)] uppercase"
                >
                  FLIP &#8634;
                </span>
              </div>
              </div>
            </SpotlightCard>
          </BorderGlow>
        </div>
      </div>
    </div>
  );
}

const HEATMAP_LEVEL_CLASSES_DARK = [
  'bg-white/[0.06]',
  'bg-[#FF7425]/25',
  'bg-[#FF7425]/50',
  'bg-[#FF7425]/75',
  'bg-[#FF7425]',
];

const HEATMAP_LEVEL_CLASSES_LIGHT = [
  'bg-black/[0.08]',
  'bg-[#FF7425]/30',
  'bg-[#FF7425]/55',
  'bg-[#FF7425]/80',
  'bg-[#FF7425]',
];

function GitHubFlipCard({
  card,
  icon,
  ctaButtonClass,
  glowProps,
  spotlightProps,
  isDark,
}) {
  const heatmapLevels = isDark
    ? HEATMAP_LEVEL_CLASSES_DARK
    : HEATMAP_LEVEL_CLASSES_LIGHT;
  const username = extractGitHubUsername(card.href);
  const [isFlipped, setIsFlipped] = useState(false);
  const [stats, setStats] = useState(null);
  const mountedRef = useRef(true);
  const isLoading = stats === null;

  useEffect(() => {
    mountedRef.current = true;
    let active = true;
    fetchGitHubStats(username).then(result => {
      if (!active || !mountedRef.current) return;
      setStats(result);
    });
    return () => {
      active = false;
      mountedRef.current = false;
    };
  }, [username]);

  const handleFlipToggle = nextState => {
    setIsFlipped(prev => {
      const target = typeof nextState === 'boolean' ? nextState : !prev;
      if (target && !stats) {
        fetchGitHubStats(username).then(result => {
          if (!mountedRef.current) return;
          setStats(result);
        });
      }
      return target;
    });
  };

  const handleCardKeyDown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleFlipToggle();
    } else if (e.key === 'Escape' && isFlipped) {
      e.preventDefault();
      handleFlipToggle(false);
    }
  };

  const resolvedStats = stats ?? FALLBACK_GITHUB_STATS;
  const heatmapCells = getRecentHeatmapCells(resolvedStats.contributions, 18);
  const reposLabel = isLoading
    ? '... REPOS'
    : typeof resolvedStats.publicRepos === 'number'
      ? `${resolvedStats.publicRepos} REPOS`
      : 'REPOS';
  const yearlyLabel =
    typeof resolvedStats.totalContributions === 'number'
      ? `${resolvedStats.totalContributions} / YR`
      : 'FLIP ↺';

  return (
    <div
      data-github-flip-card
      data-flipped={isFlipped ? 'true' : 'false'}
      className="h-full overflow-visible perspective-[1200px] transition-transform duration-300 ease-out motion-safe:hover:-translate-y-1.5 motion-reduce:transition-none"
    >
      <div
        className={`relative h-full w-full overflow-visible transition-transform duration-500 ease-out [transform-style:preserve-3d] motion-reduce:transition-none motion-reduce:[transform:none] ${isFlipped ? '[transform:rotateY(180deg)]' : '[transform:rotateY(0deg)]'
          }`}
      >
        {/* Front Face */}
        <div
          aria-hidden={isFlipped}
          className={`h-full overflow-visible [backface-visibility:hidden] [transform:rotateY(0deg)] motion-reduce:[transform:none] ${isFlipped
            ? 'pointer-events-none motion-reduce:hidden'
            : 'pointer-events-auto'
            }`}
        >
          <BorderGlow {...glowProps} className={FLIP_BORDER_GLOW_CLASS}>
            <SpotlightCard
              {...spotlightProps}
              className="h-full !rounded-[15px] !p-0"
            >
              <div
                role="button"
                tabIndex={isFlipped ? -1 : 0}
                aria-pressed={isFlipped}
                aria-label="GitHub card. Tap or press Enter to view live repositories and contributions."
                data-cursor="hover"
                onClick={() => handleFlipToggle(true)}
                onKeyDown={handleCardKeyDown}
                className="flex h-full cursor-pointer flex-col justify-between rounded-[15px] p-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] sm:p-6"
              >
              <ContactCardInner
                card={card}
                icon={icon}
                interactiveHint={
                  <div className="mt-2.5 mb-2 flex items-center justify-between font-mono text-[10px] tracking-widest text-[var(--theme-muted)] uppercase transition-colors group-hover:text-[var(--theme-accent-label)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#FF7425]"
                      />
                      <span>TAP CARD FOR LIVE STATS</span>
                    </span>
                    <span aria-hidden="true">&#8635;</span>
                  </div>
                }
                actionControl={
                  <a
                    href={card.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isFlipped ? -1 : 0}
                    data-cursor="hover"
                    onClick={e => e.stopPropagation()}
                    className={ctaButtonClass}
                  >
                    <span>{card.ctaLabel}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 motion-safe:group-hover/btn:translate-x-1 motion-reduce:transition-none"
                    >
                      &rarr;
                    </span>
                  </a>
                }
                utilityControl={
                  <a
                    href={card.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isFlipped ? -1 : 0}
                    data-cursor="hover"
                    aria-label="Open GitHub profile in new tab"
                    onClick={e => e.stopPropagation()}
                    className="group/gh shrink-0 rounded p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
                  >
                  <ExternalLinkIcon className="group-hover/gh:text-[#FF7425] motion-safe:group-hover/gh:translate-x-0.5 motion-safe:group-hover/gh:-translate-y-0.5" />
                  </a>
                }
              />
              </div>
            </SpotlightCard>
          </BorderGlow>
        </div>

        {/* Back Face (Live Repos + Contribution Heatmap) */}
        <div
          aria-hidden={!isFlipped}
          className={`absolute inset-0 h-full overflow-visible [backface-visibility:hidden] [transform:rotateY(180deg)] motion-reduce:[transform:none] ${isFlipped
            ? 'pointer-events-auto'
            : 'pointer-events-none motion-reduce:hidden'
            }`}
        >
          <BorderGlow {...glowProps} className={FLIP_BORDER_GLOW_CLASS}>
            <SpotlightCard
              {...spotlightProps}
              className="h-full !rounded-[15px] !p-0"
            >
              <div
                role="button"
                tabIndex={isFlipped ? 0 : -1}
                aria-label="GitHub live stats. Tap or press Escape to flip back."
                data-cursor="hover"
                onClick={() => handleFlipToggle(false)}
                onKeyDown={handleCardKeyDown}
                className="flex h-full cursor-pointer flex-col justify-between rounded-[15px] p-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] sm:p-6"
              >
              {/* Top Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] tracking-widest uppercase">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#FF7425] motion-reduce:animate-none"
                  />
                  <span className="shrink-0 font-semibold text-[var(--theme-accent-label)]">
                    LIVE GITHUB
                  </span>
                  <span className="shrink-0 rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface-subtle)] px-2 py-0.5 text-[9.5px] font-medium whitespace-nowrap text-[var(--theme-ink-soft)]">
                    {reposLabel}
                  </span>
                </div>

                <button
                  type="button"
                  tabIndex={isFlipped ? 0 : -1}
                  data-cursor="hover"
                  aria-label="Flip back to GitHub card front"
                  onClick={e => {
                    e.stopPropagation();
                    handleFlipToggle(false);
                  }}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--theme-border-strong)] bg-[var(--theme-surface-subtle)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--theme-ink-soft)] transition-colors hover:border-[#FF7425] hover:text-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
                >
                  <span aria-hidden="true">&#8634;</span>
                  <span>Back</span>
                </button>
              </div>

              {/* Compact 18-Week Contribution Heatmap */}
              <div className="my-1.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-stat-box-bg)] px-2.5 py-2">
                <div
                  role="img"
                  aria-label={`Recent GitHub contributions heatmap for @${username}`}
                  className="grid grid-flow-col grid-rows-7 gap-[2px]"
                >
                  {heatmapCells.map(cell => (
                    <span
                      key={cell.key}
                      title={
                        cell.date
                          ? `${cell.count} contribution${cell.count === 1 ? '' : 's'} on ${cell.date}`
                          : undefined
                      }
                      className={`h-[5px] w-full rounded-[2px] sm:h-[6px] ${isLoading
                        ? 'animate-pulse bg-[var(--theme-border)] motion-reduce:animate-none'
                        : heatmapLevels[cell.level] ?? heatmapLevels[0]
                        }`}
                    />
                  ))}
                </div>
              </div>

              {/* Bottom Action Row */}
              <div className="flex items-center justify-between gap-3">
                <a
                  href={card.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={isFlipped ? 0 : -1}
                  data-cursor="hover"
                  onClick={e => e.stopPropagation()}
                  className={ctaButtonClass}
                >
                  <span>Visit GitHub</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 motion-safe:group-hover/btn:translate-x-1 motion-reduce:transition-none"
                  >
                    &rarr;
                  </span>
                </a>

                <span className="font-mono text-[10px] tracking-widest whitespace-nowrap text-[var(--theme-muted)] uppercase">
                  {yearlyLabel}
                </span>
              </div>
              </div>
            </SpotlightCard>
          </BorderGlow>
        </div>
      </div>
    </div>
  );
}

function EmailContactCard({
  card,
  icon,
  email,
  copied,
  onCopyEmail,
  glowProps,
  glowCardClass,
  ctaButtonClass,
}) {
  return (
    <BorderGlow {...glowProps} className={glowCardClass}>
      <div
        onClick={onCopyEmail}
        className="flex h-full cursor-pointer flex-col justify-between p-5 sm:p-6"
      >
        <ContactCardInner
          card={card}
          icon={icon}
          highlighted={copied}
          actionControl={
            <div className="flex flex-wrap items-center gap-2.5 md:gap-2 lg:gap-2.5">
              <a
                href={`mailto:${email}`}
                onClick={e => e.stopPropagation()}
                data-cursor="hover"
                className={`${ctaButtonClass} group/send whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425] md:px-3.5 md:text-xs lg:px-5 lg:text-sm`}
              >
                <span>Send Email</span>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 transition-transform duration-200 motion-safe:group-hover/send:translate-x-0.5 motion-safe:group-hover/send:-translate-y-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                >
                  <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" />
                </svg>
              </a>

              <button
                type="button"
                data-cursor="hover"
                aria-live="polite"
                onClick={e => {
                  e.stopPropagation();
                  onCopyEmail();
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425] sm:text-sm md:px-3 md:text-xs lg:px-4 lg:text-sm motion-safe:active:scale-95 motion-reduce:transition-none ${copied
                  ? 'border-[#FF7425] bg-[#FF7425]/15 text-[var(--theme-accent-label)] motion-safe:scale-105'
                  : 'border-[var(--theme-border-strong)] bg-[var(--theme-surface-subtle)] text-[var(--theme-ink)] hover:border-[#FF7425] hover:text-[#FF7425]'
                  }`}
              >
                <span>
                  {copied ? (card.copiedLabel ?? 'Copied ✓') : card.ctaLabel}
                </span>
              </button>
            </div>
          }
          utilityControl={
            <a
              href={`mailto:${email}`}
              onClick={e => e.stopPropagation()}
              data-cursor="hover"
              aria-label="Open mail client"
              className="group/mail shrink-0 rounded p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
            >
              <ExternalLinkIcon className="group-hover/mail:text-[#FF7425] motion-safe:group-hover/mail:translate-x-0.5 motion-safe:group-hover/mail:-translate-y-0.5" />
            </a>
          }
        />
      </div>
    </BorderGlow>
  );
}

function StandardContactCard({
  card,
  icon,
  glowProps,
  glowCardClass,
  ctaButtonClass,
}) {
  return (
    <BorderGlow {...glowProps} className={glowCardClass}>
      <a
        href={card.href}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="hover"
        className="flex h-full flex-col justify-between rounded-[15px] p-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] sm:p-6"
      >
        <ContactCardInner
          card={card}
          icon={icon}
          actionControl={
            <span data-cursor="hover" className={ctaButtonClass}>
              <span>{card.ctaLabel}</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 motion-safe:group-hover/btn:translate-x-1 motion-safe:group-hover:translate-x-1 motion-reduce:transition-none"
              >
                &rarr;
              </span>
            </span>
          }
          utilityControl={<ExternalLinkIcon className="shrink-0" />}
        />
      </a>
    </BorderGlow>
  );
}

export default function Contact({ profile }) {
  const { isDark } = useTheme();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!profile) return null;

  const email = profile.email ?? 'amitpal8487@gmail.com';
  const resolvedLinks = {
    linkedin: profile.links?.linkedin ?? 'https://linkedin.com/in/amit1608',
    github: profile.links?.github ?? 'https://github.com/amit8487',
    leetcode: profile.links?.leetcode ?? 'https://leetcode.com/u/amit8487',
    resume: profile.links?.resume ?? '/Amit_Kumar_Resume.pdf',
  };

  const availabilityText = (
    profile.availability ?? 'OPEN TO BACKEND & SYSTEMS ENGINEERING ROLES'
  ).toUpperCase();
  const locationText = (profile.location ?? 'INDIA (IST / UTC+5:30)').toUpperCase();

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const input = document.createElement('textarea');
        input.value = email;
        input.setAttribute('readonly', '');
        input.style.position = 'absolute';
        input.style.left = '-9999px';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const rawCards =
    Array.isArray(profile.contactCards) && profile.contactCards.length
      ? profile.contactCards
      : DEFAULT_CONTACT_CARDS;

  const cards = rawCards.map(card => ({
    ...card,
    handlePill: card.type === 'email' ? email : card.handlePill,
    href: card.hrefKey ? resolvedLinks[card.hrefKey] : null,
  }));

  const glowCardClass =
    'group h-full transition-transform duration-300 ease-out motion-safe:hover:-translate-y-1.5 motion-safe:active:scale-[0.985] motion-reduce:transition-none';

  const glowProps = {
    ...CONTACT_GLOW_PROPS,
    backgroundColor: isDark ? '#0E0E0E' : '#F4EAD2',
    glowIntensity: isDark ? 0.85 : 0.72,
    fillOpacity: isDark ? 0.35 : 0.24,
  };

  const spotlightProps = {
    ...SPOTLIGHT_PROPS,
    spotlightColor: isDark
      ? 'rgba(255, 116, 37, 0.22)'
      : 'rgba(255, 116, 37, 0.18)',
  };

  const ctaButtonClass =
    'group/btn inline-flex items-center gap-2 rounded-xl bg-[#FF7425] px-5 py-2.5 text-xs font-semibold tracking-wide text-black shadow-[0_6px_20px_rgba(255,116,37,0.22)] transition-all duration-200 hover:bg-[#ff8540] hover:shadow-[0_8px_28px_rgba(255,116,37,0.38)] motion-safe:active:scale-95 motion-reduce:transition-none sm:text-sm';

  const getCardIcon = card => CARD_ICONS[card.id] ?? <MailMark />;

  const renderLeetCodeCard = card => (
    <LeetCodeFlipCard
      key={card.id}
      card={card}
      icon={getCardIcon(card)}
      ctaButtonClass={ctaButtonClass}
      glowProps={glowProps}
      spotlightProps={spotlightProps}
    />
  );

  const renderGitHubCard = card => (
    <GitHubFlipCard
      key={card.id}
      card={card}
      icon={getCardIcon(card)}
      ctaButtonClass={ctaButtonClass}
      glowProps={glowProps}
      spotlightProps={spotlightProps}
      isDark={isDark}
    />
  );

  const renderEmailCard = card => (
    <EmailContactCard
      key={card.id}
      card={card}
      icon={getCardIcon(card)}
      email={email}
      copied={copied}
      onCopyEmail={handleCopyEmail}
      glowProps={glowProps}
      glowCardClass={glowCardClass}
      ctaButtonClass={ctaButtonClass}
    />
  );

  const renderStandardCard = card => (
    <StandardContactCard
      key={card.id}
      card={card}
      icon={getCardIcon(card)}
      glowProps={glowProps}
      glowCardClass={glowCardClass}
      ctaButtonClass={ctaButtonClass}
    />
  );

  return (
    <footer id="contact" className="relative z-10">
      <MarqueeBanner text="LET'S CONNECT" arrow="↗" />

      <div className="mx-auto max-w-[1520px] px-6 pt-24 pb-12 md:px-12 xl:px-16">
        {/* Header Row */}
        <div>
          <h2 className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-[var(--theme-ink)] uppercase sm:text-5xl md:text-6xl">
            LET&apos;S BUILD{' '}
            <span className="text-outline-orange">RELIABLE</span> SYSTEMS
          </h2>

          <p className="mt-4 font-mono text-xs tracking-wider text-[var(--theme-muted)] uppercase sm:text-sm">
            {availabilityText} &middot; {locationText}
          </p>
        </div>

        {/* Compact Contact Cards Grid with Pointer-Tracking BorderGlow */}
        <div className="mt-12 grid grid-cols-1 gap-5 overflow-visible md:grid-cols-2 lg:grid-cols-3">
          {cards.map(card => {
            if (card.id === 'leetcode') return renderLeetCodeCard(card);
            if (card.id === 'github') return renderGitHubCard(card);
            if (card.type === 'email') return renderEmailCard(card);
            return renderStandardCard(card);
          })}
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[var(--theme-border)] pt-8 pr-14 font-mono text-xs text-[var(--theme-muted)] sm:flex-row sm:items-center">
          <span>
            &copy; {CURRENT_YEAR} {(profile.name ?? 'AMIT KUMAR').toUpperCase()}
          </span>
          <span>BACKEND &amp; SYSTEMS ENGINEERING</span>
        </div>
      </div>
    </footer>
  );
}
