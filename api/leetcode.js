const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql';
const DEFAULT_USERNAME = 'amit8487';
const USERNAME_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;

const USER_STATS_QUERY = `
  query getUserStats($username: String!) {
    matchedUser(username: $username) {
      profile {
        ranking
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
    }
    userContestRanking(username: $username) {
      rating
    }
  }
`;

function parseSubmissionCounts(acSubmissionNum = []) {
  const counts = {
    totalSolved: null,
    easySolved: null,
    mediumSolved: null,
    hardSolved: null,
  };

  if (!Array.isArray(acSubmissionNum)) return counts;

  for (const entry of acSubmissionNum) {
    if (!entry || typeof entry.count !== 'number') continue;
    if (entry.difficulty === 'All') counts.totalSolved = entry.count;
    else if (entry.difficulty === 'Easy') counts.easySolved = entry.count;
    else if (entry.difficulty === 'Medium') counts.mediumSolved = entry.count;
    else if (entry.difficulty === 'Hard') counts.hardSolved = entry.count;
  }

  return counts;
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

  try {
    const response = await fetch(LEETCODE_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Referer: `https://leetcode.com/u/${username}/`,
        Origin: 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioBot/1.0)',
      },
      body: JSON.stringify({
        query: USER_STATS_QUERY,
        variables: { username },
      }),
      signal: AbortSignal.timeout(5500),
    });

    if (!response.ok) {
      return res
        .status(502)
        .json({ error: `Upstream HTTP ${response.status}` });
    }

    const payload = await response.json();
    const matchedUser = payload?.data?.matchedUser;

    if (!matchedUser) {
      return res.status(404).json({ error: 'LeetCode profile not found' });
    }

    const counts = parseSubmissionCounts(
      matchedUser.submitStatsGlobal?.acSubmissionNum
    );
    const rawRanking = matchedUser.profile?.ranking;
    const rawRating = payload?.data?.userContestRanking?.rating;

    const ranking =
      typeof rawRanking === 'number' && rawRanking > 0
        ? Math.round(rawRanking)
        : null;
    const contestRating =
      typeof rawRating === 'number' && Number.isFinite(rawRating) && rawRating > 0
        ? Math.round(rawRating)
        : null;

    res.setHeader(
      'Cache-Control',
      's-maxage=1800, stale-while-revalidate=3600'
    );

    return res.status(200).json({
      username,
      ...counts,
      ranking,
      contestRating,
      source: 'leetcode-graphql',
      fetchedAt: new Date().toISOString(),
    });
  } catch {
    return res.status(502).json({ error: 'Failed to reach LeetCode API' });
  }
}
