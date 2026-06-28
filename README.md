# The Last-Minute Life Saver — AI Powered Productivity Companion ⚡

A premium, dark-mode-first, zero-framework progressive web app (PWA) built specifically for hackathons. Focuses on visual excellence, rich micro-animations, synthesized audio notifications, and client-side reactive state management.

---

## 🚀 Key Features

- 📊 **Smart Dashboard**: Greeting widgets with daily priority lists (triaged by risk index), daily activator habits, and simulated climate stats.
- 📋 **AI Task Manager**: Eisenhower Matrix Urgency grid toggling. Custom checklist details cards with visual countdown bars.
- 🛠️ **AI Task Auto-Breakdowns**: Automatically generates subtasks playlists matching task keywords (Code, Pitch Deck, Study, Room cleaning).
- 📅 **Interactive Calendar**: Custom month days cells showing pending tasks. Click to create tasks pre-filled to specific dates.
- 🤖 **AI Coach Conversational Chat**: Simulated productivity advisor chat with context-aware responses (Plan my day, Rescue mode).
- 📈 **Canvas Analytics**: Custom HTML5 Canvas graphs rendering line charts of daily productivity indexes, focus hours, and activity heatmaps.
- ⏱️ **Pomodoro Timer**: SVG ticking ring counts, synthesized white/brown rain noise soundscapes (continuous custom Audio Context generation).
- 🏆 **Gamification Engine**: Earn XP from completed tasks/focus sessions, unlock collectible levels, and streak fire animations.
- ⚙️ **Accessibility Settings**: Themes switcher, high-contrast borders toggler, font sizes scales, and data backups imports/exports.

---

## 🛠️ Technology Stack & Architecture

- **Core**: Vanilla HTML5, CSS3, & Modern ES6 JavaScript Modules.
- **Styling**: Curated HSL dark palette, custom glassmorphism, responsive grid layout flexbox.
- **Database**: Local reactive pub/sub store persisted via client `localStorage`.
- **Audio System**: Web Audio API frequency oscillation chimes (no external asset downloads).
- **Service Worker**: Cache-first offline asset caching capabilities.

### Directory Structure

```text
last-minute-saver/
├── index.html                 # Entry point SPA
├── manifest.json              # PWA settings
├── service-worker.js          # Offline cache logic
├── css/
│   ├── index.css              # Typography & reset
│   ├── components.css         # Badges, buttons, modals
│   ├── animations.css         # Particle floats, level-ups
│   └── [pages].css            # Page layout sheets
└── js/
    ├── app.js                 # Initializer & routing
    ├── store.js               # Reactive database
    ├── router.js              # Hash SPA router
    ├── ai-engine.js           # Automated prioritizer
    ├── components/            # Headers, sidebars, charts
    ├── pages/                 # Dashboard, tasks, chat
    └── utils/                 # Audio, date, math utils
```

---

## 💻 Quick Start & Setup

Since this application is built without complex JS frameworks, it has **zero build step requirements** and can run completely offline.

1. Clone or download this project directory.
2. Serve the directory using any local server, for example:
   ```bash
   npx serve .
   ```
3. Open `http://localhost:3000` in your web browser.
4. (Optional) To add home screen app launcher icons, click the PWA install icon on your browser address bar.
