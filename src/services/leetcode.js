const DEFAULT_USERNAME = 'amit8487';
const CACHE_TTL_MS = 30 * 60 * 1000;

export const FALLBACK_LEETCODE_STATS = {
  username: DEFAULT_USERNAME,
  totalSolved: 300,
  totalSolvedLabel: '300+',
  easySolved: null,
  mediumSolved: null,
  hardSolved: null,
  contestRating: null,
  ranking: null,
  isFallback: true,
};

const statsCache = new Map();
const pendingRequests = new Map();

export function extractLeetCodeUsername(url) {
  if (typeof url !== 'string' || !url.trim()) return DEFAULT_USERNAME;
  const match = url.match(/leetcode\.com\/(?:u\/)?([A-Za-z0-9_-]+)/i);
  return match?.[1] || DEFAULT_USERNAME;
}

function normalizeStats(data, username) {
  const totalSolved =
    typeof data?.totalSolved === 'number' && Number.isFinite(data.totalSolved)
      ? data.totalSolved
      : null;

  if (totalSolved === null) return null;

  const easySolved =
    typeof data?.easySolved === 'number' && Number.isFinite(data.easySolved)
      ? data.easySolved
      : null;
  const mediumSolved =
    typeof data?.mediumSolved === 'number' && Number.isFinite(data.mediumSolved)
      ? data.mediumSolved
      : null;
  const hardSolved =
    typeof data?.hardSolved === 'number' && Number.isFinite(data.hardSolved)
      ? data.hardSolved
      : null;
  const ranking =
    typeof data?.ranking === 'number' &&
    Number.isFinite(data.ranking) &&
    data.ranking > 0
      ? Math.round(data.ranking)
      : null;

  const rawRating =
    typeof data?.contestRating === 'number'
      ? data.contestRating
      : typeof data?.rating === 'number'
        ? data.rating
        : null;
  const contestRating =
    typeof rawRating === 'number' && Number.isFinite(rawRating) && rawRating > 0
      ? Math.round(rawRating)
      : null;

  return {
    username,
    totalSolved,
    totalSolvedLabel: String(totalSolved),
    easySolved,
    mediumSolved,
    hardSolved,
    contestRating,
    ranking,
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

export async function fetchLeetCodeStats(username = DEFAULT_USERNAME) {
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
        `/api/leetcode?username=${encodeURIComponent(cleanUser)}`,
        3800
      );
      const fromServerless = normalizeStats(apiPayload, cleanUser);
      if (fromServerless) {
        statsCache.set(cleanUser, { data: fromServerless, ts: Date.now() });
        return fromServerless;
      }

      // 2. Fallback for local Vite dev/preview where /api/leetcode returns index.html
      const publicPayload = await fetchJsonWithTimeout(
        `https://leetcode-api-faisalshohag.vercel.app/${encodeURIComponent(cleanUser)}`,
        4500
      );
      const fromPublic = normalizeStats(publicPayload, cleanUser);
      if (fromPublic) {
        statsCache.set(cleanUser, { data: fromPublic, ts: Date.now() });
        return fromPublic;
      }

      // 3. Offline / rate-limited graceful static fallback
      const fallback = {
        ...FALLBACK_LEETCODE_STATS,
        username: cleanUser,
      };
      return fallback;
    } finally {
      pendingRequests.delete(cleanUser);
    }
  })();

  pendingRequests.set(cleanUser, reqPromise);
  return reqPromise;
}
