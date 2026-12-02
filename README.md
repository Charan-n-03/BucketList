# BucketList AI

A Local-First, customizable **AI-powered Bucket List & Life Planner** built with React, Vite, and a **Smoked Obsidian Liquid Glass** interface.

Capture everything you want to experience, accomplish, learn, watch, read, and explore—with full browser `LocalStorage` persistence, a signature animated handwritten scribble completion effect, an interactive Customization Studio, and optional OpenRouter AI prioritization.

---

## Key Features

- **Smoked Obsidian Liquid Glass UI**
  - Animated full-viewport liquid `<canvas>` background, translucent frosted glass cards, floating pill navigation bar, mobile bottom capsule dock, and 11 split-circle theme presets (`Dark (Noir)`, `Default`, `Aero`, `Blue`, `Teal`, `Forest`, `Mocha`, `Red`, `Pink`, `AMOLED`, and `Light Frost`).
- **Signature Handwritten Scribble Completion**
  - Animated SVG strike-through (`marker`, `pen`, `double`, or `brush` styles) with customizable ink color and stroke thickness, customizable checkboxes, optional subtle completion sound, and particle celebration overlay.
- **Full Bucket List Management**
  - Quick-add bar and detailed item modal with descriptions, category, priority, personal importance rating (1–5), difficulty, estimated duration, target date, local in-app reminders, tags, location, reference links, image URLs, notes, and Goal Breakdown subtasks.
  - Supports `Pending`, `Completed`, `Someday / Wishlist`, and `Archived` statuses, item duplication, Focus Mode, and saved custom filter presets.
- **Customizable Categories**
  - Ships with 10 default categories (`Movies`, `TV Series`, `Learning Skills`, `Places to Visit`, `Things I Want to Do`, `Personal Goals`, `Experiences`, `Books`, `Technology`, `Hobbies`) and supports creating, renaming, nesting subcategories, reordering, changing icons/colors, and setting display preferences.
- **OpenRouter AI Integration (Optional)**
  - Bring your own OpenRouter API key (stored locally in your browser—never hardcoded).
  - Category-wise smart prioritization with reasoning, next-action suggestions, neglected-item detection, **Accept / Dismiss** controls, and **Priority Lock** protection so AI never overrides locked ranks.
  - Natural-language AI Assistant that proposes changes for confirmation before modifying your list.
  - Includes a local heuristic fallback so the app remains 100% functional without an API key or network connection.
- **Extreme Customization Studio**
  - Live controls for theme mode, glass opacity/blur/brightness/border/shadow, button shapes/variants/hover effects, scribble & checkbox styling, layout density/radius/navigation position, typography, dashboard widget visibility/order, and theme JSON import/export.
- **Personal Statistics & Data Portability**
  - Real-time metrics computed from your stored items (completion rate, streaks, average time to completion, weekly/monthly activity, category breakdown, and chronological achievement timeline).
  - Export/import full JSON backups, export CSV spreadsheets, or wipe local data with confirmation.

---

## Tech Stack

- **Frontend:** React 19, React Router DOM 7, Framer Motion, Lucide React, React Hot Toast
- **Build Tool:** Vite 6
- **Styling:** Modular CSS3 (`themes.css`, `glass.css`, `globals.css`) with live CSS custom properties
- **Persistence:** Browser `LocalStorage` (versioned schema + migration)
- **AI Integration:** OpenRouter Chat Completions API (`fetch`)

---

## Getting Started

### Prerequisites

- Node.js 18+ (tested on Node v24)
- npm

### Installation & Local Development

```bash
git clone https://github.com/Charan-n-03/BucketList.git
cd BucketList
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

---

## Keyboard Shortcuts

- `N` — Open the **New Bucket List Dream** modal
- `A` — Open the **BucketList AI Assistant**
- `Ctrl + K` / `Cmd + K` — Focus global search
- `Esc` — Close open modals and dialogs

---

## Local Storage & Privacy Note

All bucket list items, categories, customizations, and your optional OpenRouter API key are stored locally in your browser's `LocalStorage` (`bucketlist_ai_data_v1`). There is no backend server. Clearing your browser site data will erase stored data, so use **Settings → Export JSON** regularly to keep portable backups.

---

## Project Structure

```text
src/
  components/
    ai/              # Natural-language AI assistant modal
    bucketlist/      # Cards, quick-add bar, custom checkboxes, SVG scribble title
    common/          # Liquid canvas, buttons, toggles, segmented controls, dialogs
    dashboard/       # Charts, random picker, inspiration generator
    modals/          # Add/edit item modal, Focus Mode modal
    navigation/      # Floating top glass pill header & responsive dock
  context/           # AppContext & ThemeContext
  pages/             # Dashboard, BucketList, Categories, Statistics, Customization, Settings
  services/          # storageService, openRouterService, prioritizationService, exportService
  styles/            # themes.css, glass.css, globals.css
  utils/             # constants, helpers, validators
```

