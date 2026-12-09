# Amit Kumar — Backend & Systems Portfolio

A high-contrast, editorial portfolio for Amit Kumar, a backend and systems engineering developer focused on Python, FastAPI, C++, SQL, Redis, and data structures and algorithms.

The site uses a black, white, and orange architectural visual system with smooth Lenis scrolling, GSAP animations, responsive navigation, project detail modals, and interactive capability previews.

## Live Sections

- **Home:** Scroll-reactive hero, animated headline, profile portrait slot, stats, and social links
- **About:** Engineering focus, skill bars, résumé link, and project call-to-action
- **Projects:** Featured work cards with detailed modal views and GitHub/live demo links
- **Capabilities:** Interactive desktop previews and mobile accordions for the core engineering stack
- **Contact:** Availability, location, email copy action, LinkedIn, GitHub, LeetCode, and résumé links

## Featured Projects

| Project | Focus | Technology |
| --- | --- | --- |
| [ShareLabs](https://github.com/amit8487/ShareLabs) | Secure temporary file sharing | FastAPI, Redis, SQLModel, React, Vite |
| [Automated X Bot](https://github.com/amit8487/X-Post-bot) | Scheduled content ingestion and publishing | Python, Tweepy, JokeAPI |
| [ATM & CLI Systems Suite](https://github.com/amit8487/atm-cli-systems-suite) | State-machine and account ledger simulation | C++, Python, OOP |

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- GSAP and GSAP ScrollTrigger
- Lenis smooth scrolling
- Three.js ecosystem packages
- Oxlint

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Vite prints the local development URL in the terminal, typically `http://localhost:5173`.

### Production Build

```bash
npm run build
```

The optimized static site is generated in `dist/`.

### Preview the Build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## Project Structure

```text
.
├── public/
│   ├── Amit_Kumar_Resume.pdf
│   └── favicon.svg
├── src/
│   ├── components/      # Navigation, cursor, cards, modal, and visual effects
│   ├── data/
│   │   └── portfolio.js # Central profile, about, project, and capability content
│   ├── sections/        # Hero, about, projects, capabilities, and contact sections
│   ├── services/
│   │   └── api.js       # Async data adapter for local or future API-backed content
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── DESIGN.md
├── index.html
└── vite.config.js
```

## Updating Portfolio Content

Profile information, social links, hero copy, statistics, biography, featured projects, and capabilities are centralized in [src/data/portfolio.js](src/data/portfolio.js).

The async adapter in [src/services/api.js](src/services/api.js) currently serves local data. It includes comments showing how to replace those static returns with requests to a future FastAPI backend using `VITE_API_URL`.

Optional image fields, including `hero.portraitUrl`, `about.imageUrl`, project `imageUrl`, and capability `previewImage`, can be populated with local paths or hosted image URLs. Empty values use the existing fallback visuals.

## Design System

The visual direction and component conventions are documented in [DESIGN.md](DESIGN.md):

- Pure black canvas and deep obsidian surfaces
- Orange accent: `#FF7425`
- Display type: Syne
- Body type: Inter
- Monospace type: JetBrains Mono
- Five-column structural grid
- Responsive custom cursor and scroll progress controls
- Reduced-motion fallbacks

## Contact

- Email: [amitpal8487@gmail.com](mailto:amitpal8487@gmail.com)
- GitHub: [github.com/amit8487](https://github.com/amit8487)
- LinkedIn: [linkedin.com/in/amit1608](https://linkedin.com/in/amit1608)
- LeetCode: [leetcode.com/u/amit8487](https://leetcode.com/u/amit8487)
