/**
 * Centralized portfolio data source for Amit Kumar.
 * Kept strictly decoupled from UI components so services/api.js can
 * later swap local imports for live FastAPI endpoints seamlessly.
 */

export const PROFILE_DATA = {
  name: 'Amit Kumar',
  handle: 'amit8487',
  role: 'Backend & Systems Developer',
  stackSummary: ['Python', 'FastAPI', 'C++', 'SQL', 'Redis', 'DSA'],
  positioning:
    'Designing low-latency APIs, deterministic caching layers, and fault-tolerant backend pipelines.',
  location: 'India',
  availability: 'Open to backend & systems engineering roles',
  email: 'amitpal8487@gmail.com',
  links: {
    github: 'https://github.com/amit8487',
    leetcode: 'https://leetcode.com/u/amit8487',
    linkedin: 'https://linkedin.com/in/amit1608',
    resume: '/Amit_Kumar_Resume.pdf',
  },
  hero: {
    headline: ['BACKEND', 'SYSTEMS', 'ENGINEER'],
    portraitUrl: '', // Drop a photo URL (e.g. '/portrait.jpg') here anytime
    portraitAlt: 'Amit Kumar — Backend & Systems Engineer',
    railText: 'AMIT KUMAR — PYTHON · C++ · FASTAPI · DSA',
    pitch:
      'Building fast APIs, backend systems, and algorithms in Python & C++.',
    ctaLabel: 'VIEW WORK',
    stats: [
      { value: 300, suffix: '+', label: 'DSA PROBLEMS SOLVED' },
      { value: 10, suffix: '+', label: 'SYSTEMS BUILT' },
    ],
  },
  contactCards: [
    {
      id: 'linkedin',
      microLabel: 'PLATFORM',
      title: 'LinkedIn',
      handlePill: 'in/amit1608',
      subheading: 'Professional network',
      description:
        'Reach out for software engineering opportunities, backend architecture discussions, or professional networking.',
      ctaLabel: 'Connect on LinkedIn',
      hrefKey: 'linkedin',
    },
    {
      id: 'github',
      microLabel: 'CODE & OSS',
      title: 'GitHub',
      handlePill: '@amit8487',
      subheading: 'Open-source & repositories',
      description:
        'Explore my backend systems, FastAPI projects, ShareLabs source code, and active repositories.',
      ctaLabel: 'Explore GitHub',
      hrefKey: 'github',
    },
    {
      id: 'leetcode',
      microLabel: 'ALGORITHMS',
      title: 'LeetCode',
      handlePill: '@amit8487',
      subheading: 'Problem solving & DSA',
      description:
        'View my C++ and Python algorithmic solutions, complexity breakdowns, and coding streaks.',
      ctaLabel: 'View LeetCode',
      hrefKey: 'leetcode',
    },
    {
      id: 'email',
      type: 'email',
      microLabel: 'DIRECT INBOX',
      title: 'Email',
      handlePill: 'amitpal8487@gmail.com',
      subheading: 'Direct communication',
      description:
        'Send a direct email for backend internships, freelance engineering work, or technical collaborations.',
      ctaLabel: 'Copy Email',
      copiedLabel: 'Copied ✓',
    },
    {
      id: 'resume',
      microLabel: 'CURRICULUM VITAE',
      title: 'Resume PDF',
      handlePill: 'PDF',
      subheading: 'Experience & credentials',
      description:
        'Download my latest resume covering my B.Tech CSE background, core stack, and featured backend builds.',
      ctaLabel: 'Download Resume',
      hrefKey: 'resume',
    },
  ],
};

export const ABOUT_DATA = {
  badgeTag: 'ABOUT ME',
  headingPrefix: 'ABOUT',
  headingAccent: 'ME',
  paragraphs: [
    "Hi, I'm Amit Kumar, a 3rd year B.Tech CSE student at RJIT Gwalior (class of 2028), originally from Orai, Uttar Pradesh. I build backends with Python and FastAPI, I'm exploring RAG, and I'm looking for internships.",
  ],
  photoUrl: '/profile.jpg', // Drop your portrait into public/profile.jpg to map onto the 3D badge
  photoAlt: 'Amit Kumar — Backend & Systems Engineer',
  stageHint: 'DRAG BADGE',
  badgeCard: {
    serial: 'AMIT PAL',
    name: PROFILE_DATA.name.toUpperCase(),
    handle: `@${PROFILE_DATA.handle}`,
    role: 'BACKEND & SYSTEMS',
    stack: 'PYTHON · FASTAPI · C++ · DSA',
    location: PROFILE_DATA.location.toUpperCase(),
  },
  highlights: [
    { label: 'PRIMARY STACK', value: 'Python · FastAPI · C++' },
    { label: 'DATA & SYSTEMS', value: 'SQLModel · Redis · Linux' },
    { label: 'LOCATION', value: PROFILE_DATA.location },
  ],
  primaryCtaLabel: 'VIEW PROJECTS',
  secondaryCtaLabel: 'RESUME PDF',
  resumeUrl: PROFILE_DATA.links.resume,
};

export const PROJECTS_DATA = [
  {
    id: 'sharelabs',
    index: '01',
    category: 'BACKEND',
    title: 'ShareLabs',
    summary:
      'Secure File Sharing Platform — temporary no-login sharing via 6-char codes or QR.',
    tagline:
      'Secure File Sharing Platform — temporary no-login sharing via 6-char codes or QR.',
    imageUrl: '',
    logoUrl: '/sharelabs-icon.png',
    problemSolved:
      'Secure File Sharing Platform. Temporary document sharing with no login required. Files are shared via 6-character codes or QR codes, with optional password protection, download limits, and automatic expiry.',
    architecture: '',
    stack: ['FastAPI', 'Redis', 'SQLModel', 'Python', 'React', 'Vite'],
    metrics: [
      { label: 'Max Upload', value: '100 MB Chunked' },
      { label: 'Sessions', value: 'Redis SET NX' },
      { label: 'Expiry', value: '1–5 Days + TTL' },
    ],
    highlights: [
      'Built an async REST API (FastAPI, SQLModel) for uploads up to 100 MB, with optional bcrypt-hashed passwords and 1–5 day expiry.',
      'Designed Redis-backed download sessions (20-minute TTL) so multi-file downloads count as one against the download limit.',
      'Implemented an hourly cleanup task that removes expired and fully-downloaded shares, integrated with a React + Vite frontend.',
    ],
    githubUrl: 'https://github.com/amit8487/ShareLabs',
    liveUrl: 'https://share-labs.vercel.app',
  },
  {
    id: 'heritagesetu',
    index: '02',
    category: 'FULL-STACK & AI',
    title: 'HeritageSetu',
    summary:
      'Digital heritage marketplace connecting Uttar Pradesh artisans directly with buyers via QR provenance and an AI Cultural Guide.',
    tagline:
      'Digital heritage marketplace connecting Uttar Pradesh artisans directly with buyers via QR provenance and an AI Cultural Guide.',
    imageUrl: '',
    logoUrl: '/heritagesetu-icon.png',
    problemSolved:
      'Direct-to-buyer digital marketplace bridging local artisans across Uttar Pradesh with buyers—combining verified craft provenance, district-level discovery, and an AI-powered Cultural Guide.',
    architecture: '',
    stack: ['FastAPI', 'React', 'RAG', 'Python', 'SQL', 'Vercel'],
    metrics: [
      { label: 'Backend', value: 'FastAPI Modular' },
      { label: 'Trust', value: 'QR Provenance' },
      { label: 'AI Guide', value: 'RAG Storytelling' },
    ],
    highlights: [
      'Engineered a modular FastAPI backend powering buyer discovery, district/craft filtering, and multi-image artisan inventory workflows.',
      'Built role-based seller onboarding, fail-closed approval states, admin evidence review, and scannable QR provenance verification links.',
      'Integrated a RAG-backed Cultural Guide alongside a responsive React frontend for craft storytelling and seamless catalog exploration.',
    ],
    githubUrl: 'https://github.com/amit8487/heritagesetu',
    liveUrl: 'https://heritagesetu.vercel.app/',
  },
  {
    id: 'automated-x-bot',
    index: '03',
    category: 'AUTOMATION',
    title: 'Automated X (Twitter) Bot',
    summary: 'Scheduled content ingestion and automated X API publishing.',
    tagline: 'Scheduled content ingestion and publishing worker with rate-limit guards.',
    imageUrl: '',
    problemSolved:
      'Eliminates manual publishing overhead and duplicate-post failures by automating fetch, sanitization, and backoff-aware posting on fixed Windows Task Scheduler runs.',
    architecture:
      'Python automation runner polling JokeAPI over HTTPS, filtering payload constraints, and dispatching authenticated posts through Tweepy on scheduled Windows Task Scheduler intervals.',
    stack: ['Python', 'Tweepy', 'JokeAPI', 'Windows Task Scheduler'],
    metrics: [
      { label: 'Execution', value: 'Task Scheduler' },
      { label: 'Client', value: 'Tweepy v2' },
      { label: 'Source', value: 'JokeAPI' },
    ],
    highlights: [
      'Fetches and filters clean payloads from JokeAPI, enforcing character limits and safe formatting before publish.',
      'Integrates Tweepy OAuth credentials with defensive exception handling for transient network and API rate limits.',
      'Runs unattended on deterministic Windows Task Scheduler triggers with structured run logs.',
    ],
    githubUrl: 'https://github.com/amit8487/X-Post-bot',
    liveUrl: null,
  },
  {
    id: 'atm-cli-systems-suite',
    index: '04',
    category: 'SYSTEMS',
    title: 'ATM & CLI Systems Suite',
    summary: 'Modular OOP state-machine simulation with ledger persistence.',
    tagline: 'Modular state-machine simulation and persistent CLI transaction suite.',
    imageUrl: '',
    problemSolved:
      'Enforces deterministic state transitions, PIN validation locks, and atomic account balance invariants without coupling core domain rules to terminal I/O.',
    architecture:
      'Object-oriented C++ and Python architecture separating finite-state session management, account validation policies, and file-backed ledger persistence.',
    stack: ['C++', 'Python', 'OOP'],
    metrics: [
      { label: 'Architecture', value: 'State Machine' },
      { label: 'Paradigm', value: 'Modular OOP' },
      { label: 'Storage', value: 'File Ledger' },
    ],
    highlights: [
      'Models authentication, withdrawal guards, and session timeouts as explicit finite-state transitions.',
      'Decouples account entities and ledger persistence behind clean OOP interfaces in C++ and Python.',
      'Persists serialized account balances and transaction logs reliably across CLI executions.',
    ],
    githubUrl: 'https://github.com/amit8487/atm-cli-systems-suite',
    liveUrl: null,
  },
];

export const CAPABILITIES_DATA = [
  {
    id: 'backend-fastapi',
    index: '01',
    title: 'BACKEND & FASTAPI',
    summary: 'High-throughput REST APIs, typed schemas, and clean service layers.',
    tags: ['Python', 'FastAPI', 'Pydantic', 'REST'],
    highlights: [
      'Async request handling & clean dependency injection',
      'Strict input validation with Pydantic models',
      'Modular service & repository architecture',
    ],
    previewImage: '',
  },
  {
    id: 'dsa-algorithms',
    index: '02',
    title: 'DSA & ALGORITHMS',
    summary: 'Complexity-first problem solving and optimized data structures.',
    tags: ['C++', 'Graphs', 'Dynamic Programming', 'Trees'],
    highlights: [
      'Consistent LeetCode practice & complexity analysis',
      'Time/space trade-off optimization',
      'Clean, minimal algorithmic debugging',
    ],
    previewImage: '',
  },
  {
    id: 'databases-caching',
    index: '03',
    title: 'DATABASES & CACHING',
    summary: 'Relational modeling, ORM pipelines, and low-latency caching.',
    tags: ['SQL', 'SQLAlchemy', 'SQLModel', 'Redis'],
    highlights: [
      'Normalized relational schema design',
      'Redis caching & ephemeral state management',
      'Query profiling & indexing fundamentals',
    ],
    previewImage: '',
  },
  {
    id: 'applied-ai-rag',
    index: '04',
    title: 'APPLIED AI & RAG',
    summary: 'Document ingestion, chunking pipelines, and retrieval workflows.',
    tags: ['LangChain', 'Python', 'Document Loaders', 'Retrieval'],
    highlights: [
      'Structured document parsing & chunking pipelines',
      'Context retrieval & grounding workflows',
      'Backend-ready API integration patterns',
    ],
    previewImage: '',
  },
];

export const DSA_NOTES_DATA = [
  {
    id: 'rotate-array',
    index: '01',
    title: 'Rotate Array (In-Place Reversal)',
    category: 'Arrays / Two Pointers',
    difficulty: 'Medium',
    leetcodeSlug: 'rotate-array',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    intuition:
      'Rotating an array right by k steps moves the last k elements to the front while preserving relative order. Normalizing k = k % n and applying three consecutive two-pointer reversals—reverse [0..n-1], reverse [0..k-1], then reverse [k..n-1]—achieves exact cyclic placement with zero extra heap allocation.',
    keyInvariant: 'Double reversal restores internal element ordering within each partition.',
    pattern: 'Three-step in-place segment reversal',
    codeSnippet: `def rotate(nums: list[int], k: int) -> None:
    n = len(nums)
    k %= n
    def rev(l: int, r: int) -> None:
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1; r -= 1
    rev(0, n - 1)
    rev(0, k - 1)
    rev(k, n - 1)`,
  },
  {
    id: 'lru-cache',
    index: '02',
    title: 'LRU Cache',
    category: 'Hash Map + Doubly Linked List',
    difficulty: 'Medium',
    leetcodeSlug: 'lru-cache',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(capacity)',
    intuition:
      'Neither a hash map nor a linked list alone supports both constant-time lookup and constant-time recency reordering. Combining a key-to-node dictionary with sentinel head/tail pointers on a doubly linked list lets get() and put() unlink and re-insert nodes at MRU position in strict O(1) without scanning.',
    keyInvariant: 'Sentinel head/tail nodes eliminate null-pointer edge cases on eviction.',
    pattern: 'Intrusive DLL node pointers indexed by hash table',
    codeSnippet: `// Core O(1) node promotion invariant (C++)
void moveToFront(Node* node) {
    unlink(node);          // prev->next = next; next->prev = prev
    insertAfterHead(node); // place right after dummy head sentinel
}`,
  },
  {
    id: 'dijkstra-shortest-path',
    index: '03',
    title: 'Shortest Path (Dijkstra Min-Heap)',
    category: 'Graphs / Priority Queue',
    difficulty: 'Medium',
    leetcodeSlug: 'network-delay-time',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    intuition:
      'For non-negative edge weights, maintaining a min-heap ordered by cumulative distance guarantees that the popped vertex has already reached its globally optimal path. Pushing updated distances lazily and discarding stale entries where d > dist[u] avoids expensive decrease-key heap bookkeeping.',
    keyInvariant: 'Lazy deletion skips outdated (dist, node) pairs upon pop.',
    pattern: 'Adjacency list + binary min-heap greedy relaxation',
    codeSnippet: `while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]:
        continue  # skip stale heap entry
    for v, w in graph[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(pq, (dist[v], v))`,
  },
];
