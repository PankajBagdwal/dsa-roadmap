# DSA Roadmap — Interactive JARVIS Graph Dashboard

An interactive 3-tier **DSA Roadmap** dashboard built with **React**, **Vite**, **Tailwind CSS**, and a custom **3-pass WebGL 3D neural plasma core** (`JARVIS`).

## Features
- **3-Tier Interactive Graph**: `JARVIS` central 3D WebGL orb → **18 DSA categories** → **235 individual questions** connected via animated SVG cubic Bezier curves.
- **Persistent Progress Tracking**: 3-state progress (`Not Started`, `In Progress`, `Completed`) saved permanently in `localStorage` across refreshes, with cross-tab sync and confirmation before resetting.
- **Executive Analytics Panel**: Minimalist **`Progress Trend`** graph (`14d` cumulative curve + `Topics` 18-bar view), precision chronometer **`Learning Progress`** dial, Easy/Medium/Hard split, and clickable **Recommended Next Question**.
- **Question Details & Verified Links**: Descriptions, expected approaches, Time/Space complexities, and verified coding-platform links where available.
- **Hands-Free Voice & Command Bar**: Built-in Web Speech API `"Hey Jarvis"` wake-word mode with spoken replies (`SpeechSynthesis`), plus offline typed command execution in the AI bar.
- **Full Utility Suite**: Live search palette, difficulty/status filters, sorting, curved arc vs. hierarchy layout toggle, Study Pace Planner, Progress Brief (`.txt`), JSON export, and dual dark themes (`Obsidian Teal` / `Midnight Slate`).

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

---
Developed by **Pankaj Singh** · Instagram: [@pankaj.bagdwal_](https://instagram.com/pankaj.bagdwal_)
