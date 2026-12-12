const GITHUB_API_BASE = 'https://api.github.com/users';
const CONTRIBUTIONS_API_BASE =
  'https://github-contributions-api.jogruber.de/v4';
const DEFAULT_USERNAME = 'amit8487';
const USERNAME_PATTERN = /^[A-Za-z0-9-]{1,39}$/;

function sanitizeContributions(rawList) {
  if (!Array.isArray(rawList)) return [];
  const valid = rawList
    .filter(
      day =>
        day &&
        typeof day.date === 'string' &&
        typeof day.count === 'number' &&
        typeof day.level === 'number'
    )
    .map(day => ({
      date: day.date,
      count: Math.max(0, Math.round(day.count)),
      level: Math.min(4, Math.max(0, Math.round(day.level))),
    }));

  // Keep the most recent ~21 weeks so the client can align complete 18-20 week grids cleanly
  return valid.slice(-147);
}

export default async function handler(req, res) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rawUsername =
    typeof req.query?.username === 'string'
      ? req.query.username.trim()
      : DEFAULT_USERNAME;
  const username = USERNAME_PATTERN.test(rawUsername)
    ? rawUsername
    : DEFAULT_USERNAME;

  const userUrl = `${GITHUB_API_BASE}/${encodeURIComponent(username)}`;
  const contribUrl = `${CONTRIBUTIONS_API_BASE}/${encodeURIComponent(username)}?y=last`;

  const [userSettled, contribSettled] = await Promise.allSettled([
    fetch(userUrl, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Portfolio-Stats-Fetcher/1.0',
      },
      signal: AbortSignal.timeout(5500),
    }).then(r => (r.ok ? r.json() : null)),
    fetch(contribUrl, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Portfolio-Stats-Fetcher/1.0',
      },
      signal: AbortSignal.timeout(5500),
    }).then(r => (r.ok ? r.json() : null)),
  ]);

  const userData =
    userSettled.status === 'fulfilled' ? userSettled.value : null;
  const contribData =
    contribSettled.status === 'fulfilled' ? contribSettled.value : null;

  if (!userData && !contribData) {
    return res.status(502).json({ error: 'Failed to reach GitHub APIs' });
  }

  const publicRepos =
    typeof userData?.public_repos === 'number' ? userData.public_repos : null;
  const rawTotal = contribData?.total?.lastYear;
  const totalContributions =
    typeof rawTotal === 'number'
      ? rawTotal
      : typeof contribData?.total === 'number'
        ? contribData.total
        : null;
  const contributions = sanitizeContributions(contribData?.contributions);

  res.setHeader(
    'Cache-Control',
    's-maxage=1800, stale-while-revalidate=3600'
  );

  return res.status(200).json({
    username,
    publicRepos,
    totalContributions,
    contributions,
    source: 'github-live',
    fetchedAt: new Date().toISOString(),
  });
}
