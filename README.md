# IEEE RVCE Events

A React SPA for browsing, filtering, and bookmarking 12,000+ campus events.  
Built for the IEEE Student Branch RVCE — Web Development Hiring Challenge 2026.

---

## Getting started

### Prerequisites
- Node.js 18+
- npm

### Install

```bash
npm install
```

### Configure data source

Copy the example env file:
```bash
cp .env.example .env
```

The app reads from `VITE_DATA_SOURCE`. Two modes are supported:

| Mode | .env value | Behaviour |
|------|-----------|-----------|
| File path | `VITE_DATA_SOURCE=./events.json` | Place `events.json` in `/public`, served statically |
| URL | `VITE_DATA_SOURCE=https://pub-d6db99c9b68842a5b6f527e86583f256.r2.dev/events.json` | Fetched at runtime |

For local development — download `events.json` and place it in `/public/`:
```bash
curl -o public/events.json https://pub-d6db99c9b68842a5b6f527e86583f256.r2.dev/events.json
```

Then run:
```bash
npm run dev
```

For production / final testing, set the URL in `.env`:
```
VITE_DATA_SOURCE=https://pub-d6db99c9b68842a5b6f527e86583f256.r2.dev/events.json
```

---

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Event Feed | `/` | All events with search, filter, sort, pagination |
| Event Detail | `/event/:id` | Full view of a single event |
| Bookmarks | `/bookmarks` | Saved events, persisted in localStorage |

---

## Additional features built

- **Dirty data handling** — All inconsistencies in the dataset (mixed timestamp formats, 3 coordinate shapes, em-dash emails, tag case inconsistencies, overfilled registrations) are normalized in `src/utils/normalizeEvent.js` — a single, well-commented module that every event passes through before touching any UI component.
- **Live capacity bar** — Colour-coded fill bar (green/yellow/red) with over-capacity detection.
- **Tag normalization** — "FREE FOOD", "FreeFood", "freefood" all become "Free Food" via camelCase splitting + Title Case conversion.
- **Sort options** — Newest, soonest date, latest date, filling up fastest.
- **Club filter** — Filter by any host club.
- **Show/hide cancelled** — Cancelled events are hidden by default with a toggle to reveal them.
- **Cancelled warning on Bookmarks** — If you've bookmarked a cancelled event, a banner alerts you.
- **Maps integration** — If coordinates exist (any format), an "Open in Maps" link is generated.
- **Social links** — Instagram/LinkedIn links rendered on detail page when present.
- **Pagination** — 24 events per page to keep render performance stable on 12k events.
- **Keyboard navigation** — Cards are focusable and openable via Enter key.

---

## Data handling decisions

The dataset had several deliberate inconsistencies. All handled in `src/utils/normalizeEvent.js`:

```
start_time / end_time  →  Unix ms OR ISO string OR null  →  parsed to Date | null
map_coordinates        →  {latitude,longitude} OR {lat,lng} OR [lat,lng] OR null  →  {lat,lng} | null
contact_email          →  valid email OR "—" OR missing  →  string | null
tags                   →  mixed case  →  Title Case, deduplicated
current_registrations  →  can exceed max_capacity  →  flagged, shown in UI
organizer_socials      →  null OR object with null values  →  extracted safely
is_cancelled: true     →  still present in feed  →  filtered by default, badge shown
```

---

## Tech stack

- React 18 + Vite
- React Router v6
- Space Grotesk + JetBrains Mono (Google Fonts)
- No component library — all CSS custom properties
