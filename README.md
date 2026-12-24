# WeddingSphere

A wedding service marketplace connecting couples and vendors — featuring venue discovery, curated portfolios, editorial lookbooks, side-by-side comparison, direct messaging, appointment booking, and a merchant studio.

## Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Lucide Icons**

State currently runs client-side using seeded data (`src/data/seed.ts`) persisted to `localStorage`.

## Getting Started

Prerequisites: **Node.js 22+**

```bash
npm install
npm run dev
```

The dev server starts at `http://localhost:3000`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite dev server |
| `npm run build` | Build production assets into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Type-check with `tsc --noEmit` |
| `npm test` | Run unit tests (`src/utils/marketplace.test.ts`) |
| `npm run clean` | Remove the `dist/` build directory |

## Project Structure

```text
src/
  assets/images/     Editorial photography bundled by Vite
  components/        UI views, modals, drawers, and layout components
  data/seed.ts       Initial marketplace vendors, lookbooks, threads, and bookings
  types/wedding.ts   Shared TypeScript domain types
  utils/             Filtering, comparison, validation helpers, and tests
  App.tsx            Root state management and view routing
  index.css          Tailwind theme tokens and base styles
  main.tsx           Application entry point
```
