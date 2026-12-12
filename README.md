<div align="center">

# Amit Kumar

### Backend & Systems Portfolio

A high-contrast, editorial portfolio built in black, white and orange.
Smooth scrolling, GSAP animations, and a 3D identity badge you can actually drag around.

<br />

![React](https://img.shields.io/badge/React_19-0A0A0A?style=for-the-badge&logo=react&logoColor=FF7425)
![Vite](https://img.shields.io/badge/Vite_8-0A0A0A?style=for-the-badge&logo=vite&logoColor=FF7425)
![Tailwind](https://img.shields.io/badge/Tailwind_4-0A0A0A?style=for-the-badge&logo=tailwindcss&logoColor=FF7425)
![GSAP](https://img.shields.io/badge/GSAP-0A0A0A?style=for-the-badge&logo=greensock&logoColor=FF7425)
![Three.js](https://img.shields.io/badge/Three.js-0A0A0A?style=for-the-badge&logo=threedotjs&logoColor=FF7425)

<br />

[GitHub](https://github.com/amit8487) · [LinkedIn](https://linkedin.com/in/amit1608) · [LeetCode](https://leetcode.com/u/amit8487) · [Email](mailto:amitpal8487@gmail.com)

</div>

---

## 👋 About

I'm Amit, a backend and systems developer and a 3rd-year B.Tech CSE student at RJIT Gwalior (class of 2028), based in India. I work mostly with **Python, FastAPI, C++, SQL and Redis**, I'm exploring RAG, and I spend a lot of time on data structures and algorithms.

This repo is the source for my portfolio site.

## 📑 Table of Contents

- [Sections](#-sections)
- [Featured Projects](#-featured-projects)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Updating Content](#updating-content)
- [Design System](#-design-system)
- [Contact](#-contact)

## 🧭 Sections

| Section | What's in it |
| :-- | :-- |
| **Home** | Scroll-reactive hero, animated headline, portrait fallback, stats, social links, and a scroll-linked name morph |
| **About** | Interactive Three.js lanyard badge, profile and badge artwork, engineering highlights, résumé link, project call-to-action |
| **Projects** | Featured work cards with ShareLabs branding, GSAP FLIP modal transitions, GitHub and live demo links |
| **Capabilities** | Interactive desktop previews and mobile accordions for the core engineering stack |
| **Contact** | Compact pointer-tracking cards for LinkedIn, GitHub, LeetCode, email copy and résumé download |
| **Navigation** | Glassmorphism branched menu with section links and external profiles |

## 🚀 Featured Projects

| Project | Focus | Built with |
| :-- | :-- | :-- |
| [**ShareLabs**](https://github.com/amit8487/ShareLabs) | Secure temporary file sharing | `FastAPI` `Redis` `SQLModel` `React` `Vite` |
| [**Automated X Bot**](https://github.com/amit8487/X-Post-bot) | Scheduled content ingestion and publishing | `Python` `Tweepy` `JokeAPI` |
| [**ATM & CLI Systems Suite**](https://github.com/amit8487/atm-cli-systems-suite) | State-machine and account ledger simulation | `C++` `Python` `OOP` |

## 🛠 Tech Stack

- **Framework:** React 19, Vite 8
- **Styling:** Tailwind CSS 4
- **Motion:** GSAP + ScrollTrigger, Lenis smooth scrolling
- **3D:** Three.js and ecosystem packages
- **Icons:** Hugeicons
- **Linting:** Oxlint

## ⚡ Getting Started

**Prerequisites:** Node.js 20+ and npm.

```bash
# install dependencies
npm install

# start the dev server (usually http://localhost:5173)
npm run dev
```

Other scripts:

```bash
npm run build     # production build, output goes to dist/
npm run preview   # preview the production build locally
npm run lint      # run Oxlint
```

## 🗂 Project Structure

<div align="center">
  <img src="./public/project-structure.svg" alt="Project branch structure" width="820" />
</div>

<a id="updating-content"></a>

## ✏️ Updating Content

Profile info, social links, hero copy, stats, bio, featured projects and capabilities all live in [`src/data/portfolio.js`](src/data/portfolio.js).

The adapter in [`src/services/api.js`](src/services/api.js) currently serves that local data. It has comments showing how to swap the static returns for requests to a future FastAPI backend using `VITE_API_URL`.

<details>
<summary><b>Images and the 3D badge</b></summary>

<br />

Optional image fields: `hero.portraitUrl`, `about.photoUrl`, project `imageUrl` and `logoUrl`, and capability `previewImage`. Right now the site uses `/profile.jpg` for the About badge and `/sharelabs-icon.png` for the ShareLabs card. Missing or empty images fall back to the built-in visuals.

The 3D badge is rendered by [`Lanyard.jsx`](src/components/Lanyard.jsx), and its front and back artwork is generated from the data in [`lanyardBadge.js`](src/utils/lanyardBadge.js). The About highlights and Contact cards use the pointer-tracking orange glow from [`BorderGlow.jsx`](src/components/BorderGlow.jsx).

</details>

## 🎨 Design System

Full conventions are in [`DESIGN.md`](DESIGN.md). The short version:

| Token | Value |
| :-- | :-- |
| Canvas | Pure black with deep obsidian surfaces |
| Accent | `#FF7425` (orange) |
| Display font | Syne |
| Body font | Inter |
| Mono font | JetBrains Mono |
| Layout | Five-column structural grid |

Also includes a responsive custom cursor, scroll progress controls and reduced-motion fallbacks.

## 📬 Contact

| | |
| :-- | :-- |
| **Email** | [amitpal8487@gmail.com](mailto:amitpal8487@gmail.com) |
| **GitHub** | [github.com/amit8487](https://github.com/amit8487) |
| **LinkedIn** | [linkedin.com/in/amit1608](https://linkedin.com/in/amit1608) |
| **LeetCode** | [leetcode.com/u/amit8487](https://leetcode.com/u/amit8487) |

<div align="center">

<sub>Built by Amit Kumar</sub>

</div>