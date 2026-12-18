# nightbus.fm — Deluxe Bus (डीलक्स बस)

> **DELUXE BUS • NIGHT ROUTE • OPEN ALL HOURS**

An atmospheric late-night Indian highway bus experience built with React, Vite, and Tailwind CSS. Ride along a continuous midnight journey with ambient highway video, live weather and GPS-based route tracking, and an integrated YouTube Music radio player.

---

## Features

- **Cinematic Night Bus Scene**: Continuous dual-video crossfade loop (`nightbus-travel-enhanced.mp4`) with subtle bus suspension animation, city atmosphere metadata (`Shimla`, `Bhubaneswar`, `Kolkata`, `Mumbai`, `Varanasi`, `Delhi`), and an animated highway bus indicator along the bottom road line.
- **YouTube Music Player & Playlist Drawer**: Powered by the YouTube IFrame Player API (`useYouTubePlaylistPlayer`), featuring play/pause, next/previous track controls, interactive seek bar, mute persistence (`localStorage`), and a slide-out playlist drawer.
- **GPS Route & Stop Planner**: Auto-detects your current location via browser Geolocation and BigDataCloud reverse geocoding, calculates driving distance and travel time via the OSRM routing API, and displays ordered stops (`Bhubaneswar`, `Cuttack`, `Puri`, `Khordha`, `Chandrasekharpur`) with manual origin fallback.
- **Live Location, Weather & Clock HUD**: Displays detected city/country, real-time temperature and weather conditions via Open-Meteo, a live 12-hour clock, and the active passing stop in the top bar.

---

## Tech Stack

- **Framework**: [React 19](https://react.dev/) + [Vite 8](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`, `clsx`, `tailwind-merge`)
- **Animations**: [Framer Motion](https://motion.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Linter**: [Oxlint](https://oxc.rs/)
- **External APIs**:
  - YouTube IFrame Player API (audio/track playback)
  - BigDataCloud Reverse Geocode Client API (city/country lookup)
  - Open-Meteo Forecast API (live weather)
  - OSRM Public Routing API (road distance & duration)

---

## Project Structure

```text
nightbus.fm/
├── public/
│   ├── assets/
│   │   ├── artwork/          # Track cover art
│   │   └── images/           # Bus interior & city backdrop imagery
│   └── videos/               # Ambient night highway video loops
├── src/
│   ├── components/           # UI widgets, HUD, drawers, bus & road layers
│   ├── data/                 # Track sources (music.js), routes.js, scenes.js
│   ├── hooks/                # useRoute, useUserLocationWeather, useYouTubePlaylistPlayer
│   ├── utils/                # YouTube API loader & route helpers
│   ├── App.jsx               # Main application layout & state orchestration
│   ├── index.css             # Tailwind v4 setup & custom animations
│   └── main.jsx              # Entry point
├── index.html
├── package.json
└── vite.config.js
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- npm

### Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` across the project |

---

## Notes

- **Geolocation & Weather**: Browser location permission is required for automatic GPS origin detection and local weather; if denied or outside the supported route hubs, you can pick an origin manually in the route selector.
- **Audio Playback**: Uses the YouTube IFrame Player API in the browser, so an active internet connection is required to stream tracks.
