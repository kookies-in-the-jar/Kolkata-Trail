# Kolkata Trail

Kolkata Trail is an interactive city guide for discovering Kolkata through curated itineraries, local food, heritage landmarks, and community field notes. Build a day plan around your interests, starting point, and departure time, then save routes and dishes for later.

## Features

- Browse curated trails and explore their stops on a heritage map.
- Create an itinerary using your interests, starting point, and departure time.
- Discover local eateries and save dishes.
- Record field memories and browse the field journal.
- Save trails, dishes, and memories in your browser using local storage.
- Export a trail as a shareable folio.

## Getting started

### Requirements

- Node.js (current LTS recommended)
- npm

### Install and run

```bash
git clone https://github.com/kookies-in-the-jar/Kolkata-Trail.git
cd Kolkata-Trail
npm install
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:3000`).

Route suggestions use the project's curated local data. No API key or `.env` file is required to run the current app.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server. |
| `npm run build` | Create a production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run the TypeScript compiler without emitting files. |

## Project structure

```text
design/       Design reference and prompt
src/
  assets/     Local image assets
  components/ Interface sections, map, and modals
  data/       Curated trails and route synthesis
  types/      Shared TypeScript types
  App.tsx     Application state and page composition
  index.css   Global styles
  main.tsx    Application entry point
```

Saved trails, dishes, and field memories are stored in the browser's local storage on the current device and browser.
