# Design Specification — Architectural Portfolio (Brick 1)

## 1. Visual Direction
Minimalist, high-contrast architectural developer portfolio built on pure black (`#000000`), deep obsidian surfaces (`#0E0E0E`), faint vertical structural grid lines, hollow outlined display typography, and vibrant orange (`#FF7425`) surgical accents.

## 2. Color System
| Token | Value | Role |
|---|---|---|
| `--color-bg` | `#000000` | Pure Black — primary canvas background |
| `--color-surface` | `#0E0E0E` | Secondary Surface — elevated panels, controls, and surfaces |
| `--color-border` | `rgba(255, 255, 255, 0.07)` | Hairline borders and continuous vertical grid lines |
| `--color-text` | `#FFFFFF` | Primary headings, labels, and body contrast |
| `--color-muted` | `#9A9A9A` | Secondary copy, indices, and metadata |
| `--color-accent` | `#FF7425` | Vibrant Orange — monogram, cursor, active states, and progress ring |

## 3. Typography
- **Display (`--font-display`):** `Syne` (weights 700, 800) — bold geometric display sans-serif for uppercase architectural headings and drawer navigation.
- **Body (`--font-sans`):** `Inter` (weights 400–700) — clean readable UI and body prose.
- **Monospace (`--font-mono`):** `JetBrains Mono` (weights 400–600) — numeric indices (`01.`–`06.`), tags, and telemetry badges.
- **Hollow Stroke Utilities:** `.text-outline-orange` (`1.5px #FF7425` stroke) and `.text-outline-white` (`1px rgba(255, 255, 255, 0.45)` stroke).

## 4. Global Shell Architecture
- **Vertical Grid (`GridBackground`):** Fixed full-screen overlay (`z-0`, `pointer-events-none`) with 5 evenly spaced 1px vertical hairline lines (`rgba(255, 255, 255, 0.06)`).
- **Custom Cursor (`CustomCursor`):** Desktop-only trailing orange dot (`6px`) and lerped outer ring (`34px`, `1.5px solid #FF7425`), scaling to `1.5` with `rgba(255, 116, 37, 0.12)` fill over interactive elements.
- **Sticky Navbar & Drawer (`Navbar`):** `80px` (`h-20`) fixed top bar transitioning to `bg-black/80 backdrop-blur-md border-b border-white/10` past `40px` scroll, paired with a fullscreen `data-lenis-prevent` drawer (`01. HOME` – `06. CONTACT`).
- **Scroll Progress (`ScrollProgressBtn`):** Fixed `bottom-6 right-6` `44px` circular back-to-top button driven by Lenis scroll progress (`0`–`1`).
