<div align="center">

# nightbus.fm — Deluxe Bus (डीलक्स बस)

**DELUXE BUS • NIGHT ROUTE • OPEN ALL HOURS**

An atmospheric late-night Indian highway bus experience built with React, Vite, and Tailwind CSS. Ride along a continuous midnight journey with ambient bus interior footage, live GPS routing and weather, and a curated 90s Bollywood YouTube Music radio player.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=fff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=fff)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-13-0055FF?logo=framer&logoColor=fff)
![Oxlint](https://img.shields.io/badge/Lint-Oxlint-8B5CF6)

</div>

---

## Features

- **Ambient Night Bus Journey**
  - Seamless dual-video crossfade loop (`public/videos/nightbus-travel-enhanced.mp4`) with single-trigger transition handling to eliminate frame stutter and reduce dual-decoder overhead.
  - Subtle bus suspension motion (automatically respects `prefers-reduced-motion`).
  - Minimal animated highway bus route indicator across the bottom road line.
- **YouTube Music 90s Radio Player (25 Verified Tracks)**
  - Powered by the YouTube IFrame Player API (`useYouTubePlaylistPlayer`).
  - Play/pause, next/previous, interactive seek bar, persistent mute state (`localStorage`), and automatic advance to the next track when a song finishes.
  - Resilient error handling: detects unembeddable tracks (`100` / `101` / `150`), skips cleanly without stale-closure loops, stops after exhausting the playlist, and links directly to the failing track on YouTube.
  - Slide-out playlist drawer (*Bus Wale Ki Playlist — 90s Hits*) displaying track numbers, titles, artists, durations, live playing indicator, and `Escape` key dismissal.
- **GPS Route & Stop Planner**
  - Automatic geolocation detection via the browser Geolocation API + BigDataCloud reverse geocoding.
  - Real road distance and driving duration via the public OSRM routing API.
  - Ordered intermediate stops between supported Odisha hubs (`Bhubaneswar`, `Cuttack`, `Puri`, `Khordha`, `Chandrasekharpur`) with manual origin fallback when location access is denied.
- **Live HUD & Weather**
  - Real-time 12-hour clock, active passing stop badge in the top bar, current city/country card, and live temperature & weather conditions via Open-Meteo.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [React 19](https://react.dev/) + [Vite 8](https://vite.dev/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`, `clsx`, `tailwind-merge`) |
| Motion | [Framer Motion](https://motion.dev/) |
| Icons | [Lucide React](https://lucide.dev/) |
| Linting | [Oxlint](https://oxc.rs/) |
| Audio | YouTube IFrame Player API |
| Geocoding & Weather | [BigDataCloud Reverse Geocode API](https://www.bigdatacloud.com/) · [Open-Meteo API](https://open-meteo.com/) |
| Routing | [OSRM Public Routing API](https://project-osrm.org/) |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- npm

### Local Development

```bash
# Install dependencies
npm install

# Start the Vite dev server with HMR
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` across the codebase |

---

## Project Structure

```text
nightbus.fm/
├── public/
│   ├── assets/
│   │   ├── artwork/                # Track cover art assets
│   │   └── images/                 # Bus interior & city backdrop stills
│   └── videos/
│       └── nightbus-travel-enhanced.mp4
├── src/
│   ├── components/
│   │   ├── AlbumArtwork.jsx        # Track thumbnail with fallback icon
│   │   ├── AnimatedBusRoad.jsx     # Highway line & cruising mini bus
│   │   ├── BottomLeftWidget.jsx    # Current city/country card
│   │   ├── BottomRightWidget.jsx   # Live Open-Meteo weather card
│   │   ├── BusInteriorExperience.jsx # Seamless dual-video crossfade background
│   │   ├── Header.jsx              # Brand, passing stop, clock, mute, stops toggle
│   │   ├── HeroTitle.jsx           # Centered Hindi/English hero title
│   │   ├── MusicPlayer.jsx         # Floating YouTube Music radio bar
│   │   ├── Playlist.jsx            # Slide-out route & stops drawer
│   │   ├── RouteSelector.jsx       # Bottom route picker & active route pill
│   │   └── YouTubePlaylistDrawer.jsx # 90s playlist drawer
│   ├── data/
│   │   ├── music.js                # 25 verified YouTube Music tracks & playlist helpers
│   │   ├── routes.js               # Supported hubs, coordinates, route graph & haversine
│   │   └── scenes.js               # City atmosphere metadata
│   ├── hooks/
│   │   ├── useRoute.js             # Geolocation, OSRM routing & stop progression
│   │   ├── useUserLocationWeather.js # Reverse geocode + Open-Meteo weather
│   │   └── useYouTubePlaylistPlayer.js # Resilient YouTube IFrame player controller
│   ├── utils/
│   │   └── youtubePlayer.js        # Singleton YouTube IFrame API loader
│   ├── App.jsx                     # Root layout & state orchestration
│   ├── index.css                   # Tailwind v4 theme & animations
│   └── main.jsx                    # Application entry point
├── index.html
├── package.json
└── vite.config.js
```

---

## Deployment (Vercel)

This project builds as a static Vite SPA (`dist/`).

```bash
# Deploy directly with Vercel CLI
vercel --prod
```

Or connect the GitHub repository (`soumyarlenka/nightbus.fm`) in the Vercel dashboard with:

- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

No environment variables are required.

---

## Notes & Troubleshooting

- **Location & Weather:** Browser location permission is required for automatic origin detection and local weather. If denied, click **SELECT MANUALLY** in the route picker to choose an origin city.
- **Audio Playback:** Tracks stream directly via the YouTube IFrame Player API; an active internet connection is required. If a video owner disables iframe embedding, the player automatically skips to the next playable track.
- **Swapping Background Video:** Replace `public/videos/nightbus-travel-enhanced.mp4` with any horizontal 1080p/2K/4K MP4 to change the journey scenery without modifying code.

---

## License

Private / personal project — check repository settings for reuse terms.
