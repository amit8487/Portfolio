const DEFAULT_USERNAME = 'amit8487';
const CACHE_TTL_MS = 30 * 60 * 1000;

export const FALLBACK_GITHUB_STATS = {
  username: DEFAULT_USERNAME,
  publicRepos: null,
  totalContributions: null,
  contributions: [],
  isFallback: true,
};

const statsCache = new Map();
const pendingRequests = new Map();

export function extractGitHubUsername(url) {
  if (typeof url !== 'string' || !url.trim()) return DEFAULT_USERNAME;
  const match = url.match(/github\.com\/([A-Za-z0-9-]+)/i);
  return match?.[1] || DEFAULT_USERNAME;
}

export function getRecentHeatmapCells(contributions = [], weeks = 20) {
  const safeWeeks = Math.max(16, Math.min(20, weeks));
  const totalCells = safeWeeks * 7;

  if (!Array.isArray(contributions) || contributions.length === 0) {
    return Array.from({ length: totalCells }, (_, idx) => ({
      key: `empty-${idx}`,
      date: '',
      count: 0,
      level: 0,
      empty: true,
    }));
  }

  const last = contributions[contributions.length - 1];
  const parsedDate = last?.date ? new Date(`${last.date}T00:00:00Z`) : null;
  const lastWeekday =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.getUTCDay()
      : 6;

  // Align strictly to Sunday -> Saturday columns ending at the current week
  const takeDays = (safeWeeks - 1) * 7 + (lastWeekday + 1);
  const sliced = contributions.slice(-takeDays);
  const cells = sliced.map((day, idx) => ({
    key: day.date || `d-${idx}`,
    date: day.date || '',
    count: typeof day.count === 'number' ? day.count : 0,
    level:
      typeof day.level === 'number'
        ? Math.min(4, Math.max(0, Math.round(day.level)))
        : 0,
    empty: false,
  }));

  // Pad leading empty slots only if the history has fewer than takeDays entries
  while (cells.length < takeDays) {
    cells.unshift({
      key: `lead-${cells.length}`,
      date: '',
      count: 0,
      level: 0,
      empty: true,
    });
  }

  // Pad remaining future days in the last week so grid-flow-col keeps exact 7-row alignment
  while (cells.length < totalCells) {
    cells.push({
      key: `tail-${cells.length}`,
      date: '',
      count: 0,
      level: 0,
      empty: true,
    });
  }

  return cells;
}

function normalizeGitHubData(raw, username) {
  if (!raw || typeof raw !== 'object') return null;
  const publicRepos =
    typeof raw.publicRepos === 'number' && Number.isFinite(raw.publicRepos)
      ? raw.publicRepos
      : typeof raw.public_repos === 'number' && Number.isFinite(raw.public_repos)
        ? raw.public_repos
        : null;

  const rawTotal =
    typeof raw.totalContributions === 'number'
      ? raw.totalContributions
      : typeof raw.total?.lastYear === 'number'
        ? raw.total.lastYear
        : typeof raw.total === 'number'
          ? raw.total
          : null;

  const totalContributions =
    typeof rawTotal === 'number' && Number.isFinite(rawTotal) ? rawTotal : null;

  const contributions = Array.isArray(raw.contributions)
    ? raw.contributions
        .filter(
          d =>
            d &&
            typeof d.date === 'string' &&
            typeof d.count === 'number' &&
            typeof d.level === 'number'
        )
        .slice(-147)
    : [];

  if (publicRepos === null && contributions.length === 0) return null;

  return {
    username,
    publicRepos,
    totalContributions,
    contributions,
    isFallback: false,
  };
}

async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchGitHubStats(username = DEFAULT_USERNAME) {
  const cleanUser = username || DEFAULT_USERNAME;
  const cached = statsCache.get(cleanUser);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  if (pendingRequests.has(cleanUser)) {
    return pendingRequests.get(cleanUser);
  }

  const reqPromise = (async () => {
    try {
      // 1. Try production / Vercel serverless endpoint first
      const apiPayload = await fetchJsonWithTimeout(
        `/api/github?username=${encodeURIComponent(cleanUser)}`,
        3800
      );
      const fromServerless = normalizeGitHubData(apiPayload, cleanUser);
      if (fromServerless) {
        statsCache.set(cleanUser, { data: fromServerless, ts: Date.now() });
        return fromServerless;
      }

      // 2. Local dev/preview CORS-enabled direct fallback
      const [userRes, contribRes] = await Promise.all([
        fetchJsonWithTimeout(
          `https://api.github.com/users/${encodeURIComponent(cleanUser)}`,
          4500
        ),
        fetchJsonWithTimeout(
          `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(cleanUser)}?y=last`,
          4500
        ),
      ]);

      const merged = normalizeGitHubData(
        {
          public_repos: userRes?.public_repos ?? null,
          total: contribRes?.total ?? null,
          contributions: contribRes?.contributions ?? [],
        },
        cleanUser
      );

      if (merged) {
        statsCache.set(cleanUser, { data: merged, ts: Date.now() });
        return merged;
      }

      return {
        ...FALLBACK_GITHUB_STATS,
        username: cleanUser,
      };
    } finally {
      pendingRequests.delete(cleanUser);
    }
  })();

  pendingRequests.set(cleanUser, reqPromise);
  return reqPromise;
}
