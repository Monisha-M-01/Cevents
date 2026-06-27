# IEEE RVCE Events

A premium, highly interactive React Single Page Application (SPA) for browsing, filtering, and bookmarking 12,000+ campus events at RVCE.

🌐 **Live Demo**: [cevents-two.vercel.app](https://cevents-two.vercel.app/)

---

## 🚀 How to Run the Project Locally

### 1. Prerequisites
- **Node.js**: Version 18 or higher.
- **npm**: Installed with Node.js.

### 2. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 3. Configure the Data Source
Copy the example environment file:
```bash
cp .env.example .env
```
The app reads the event data from the `VITE_DATA_SOURCE` environment variable. By default, it is configured to fetch data at runtime:
```
VITE_DATA_SOURCE=https://pub-d6db99c9b68842a5b6f527e86583f256.r2.dev/events.json
```

If you prefer to load data locally, download the dataset and place it in the `public/` directory:
```bash
curl -o public/events.json https://pub-d6db99c9b68842a5b6f527e86583f256.r2.dev/events.json
```
And set `.env` to:
```
VITE_DATA_SOURCE=./events.json
```

### 4. Run the Development Server
Start Vite's development server:
```bash
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

*To view the app on your mobile phone on the same network, run `npm run dev -- --host`.*

---

## 🌟 Features & Enhancements Built

### 1. Rich Visual Aesthetics & Background Integration
- **Dual Background System**: Combined a particle network layer (`ParticleBackground`) with a deep cosmic galaxy layer (`GalaxyBackground`) rendered in 3D-like parallax space with moving nebulae, twinkling stars, and green comets. The particle canvas is styled with transparency to let the violet/blue nebulae show through.
- **Micro-animations**: Subtle drift animations, card hover glows, and skeleton loaders enrich the user experience.

### 2. Robust Data Normalization (`normalizeEvent.js`)
Normalizes dirty, inconsistent fields in the 12,000+ event dataset at runtime before passing to UI layers:
- **Mixed Timestamps**: Parsed into standard date/time structures.
- **Coordinates Parsing**: Supports three shapes (`{latitude,longitude}`, `{lat,lng}`, and `[lat,lng]`) to generate maps integration.
- **Tag Title Casing**: Standardizes variations like `"FREE FOOD"`, `"FreeFood"`, and `"freefood"` into `"Free Food"`.
- **Safe Socials**: Secure extraction of organizer social networks.
- **Registration Capacity**: Captures capacity states, capping percentages cleanly and highlighting over-filled events.

### 3. Advanced Filtering & Sorting
- **Smart stats counters**: Accurately counts active events and parses cancelled events (supporting string/number representation of `is_cancelled`).
- **Show Cancelled Toggle**: Features a custom checkmark and glowing red active indicator.
- **Sorting Options**: Sort by newest, soonest start, latest start, or filling up fastest.
- **Search bar with hotkey**: Pressing `/` instantly focuses the search input.

### 4. Interactive "Secure Seat" Button
On the Event Detail page:
- If a valid `contact_email` exists, clicking **Secure Seat** automatically triggers a `mailto` link.
- If no contact email is present in the dataset, clicking it displays a custom animated tooltip stating: *"Registration details will be announced soon."*
- If the event is cancelled, the button is disabled and displays *"Cancelled"*.

### 5. Mobile Responsiveness & Scroll UX
- **Mobile Stacking**: Designed a layout query below `480px` to stack search and filter header controls.
- **Smooth Navigation Anchors**: Clicking **Explore events** on the landing hero scrolls past stats cards directly into the search/filter controls.
- **Scroll Restoration**: Automatically scrolls to the top of the details page on navigation.

### 6. Empty State Handler
- Returns a descriptive search empty state message: *"No events found for your search. Try different keywords or clear filters."*
- Includes a **Clear Filters** button to reset state immediately.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite
- **Routing**: React Router v6
- **Styling**: Pure CSS Variables & Custom Animations (no third-party component libraries)
- **Fonts**: Space Grotesk & JetBrains Mono (Google Fonts)
