# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI Designote — a skeuomorphic weekly notebook app where users paste/drop design screenshots, and an AI service (DashScope/Qwen) auto-generates Chinese design terminology keywords. The UI mimics a physical journal with Polaroid cards, binder rings, masking tape, and paper clips.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite 8 + Tailwind CSS 4
- **Backend**: Express 5 + TypeScript (CommonJS)
- **Database**: SQLite + Drizzle ORM (better-sqlite3)
- **AI**: DashScope API (model `qwen3.6-plus`) — image analysis returns Chinese design terms
- **Animation**: Framer Motion 12, GSAP 3
- **Grid Layout**: `@egjs/react-infinitegrid`

## Commands

```bash
# Server (from server/)
npm run dev              # tsx watch src/index.ts — hot-reload on port 3011
npm run db:generate      # drizzle-kit generate — create migration from schema changes
npm run db:migrate       # drizzle-kit migrate — apply migrations

# Client (from client/)
npm run dev              # vite dev server on port 5183, proxies /api and /uploads to :3011
npm run build            # tsc -b && vite build
npm run lint             # eslint .
```

No test framework is configured.

## Architecture

```
client/               React SPA (ESM)
  src/pages/          WeekView — single-page app root, week navigation + calendar overlay
  src/components/     Skeuomorphic UI components (PolaroidCard, BinderRings, NotebookPage, etc.)
  src/hooks/          useWeek (data fetching), useImageUpload (upload + auto-analyze), useTerms
  src/lib/            api.ts (fetch wrappers), weekUtils.ts (ISO week math), slotConfig.ts (3x3 grid layout)
server/               Express REST API (CommonJS)
  src/routes/         weeks.ts, images.ts, terms.ts
  src/db/schema.ts    Drizzle ORM schema (weeks, images, terms tables)
  src/services/       vision.ts — DashScope AI image analysis
  src/index.ts        Express entry, CORS, static file serving
shared/               Shared TypeScript types (imported via @shared/* alias in both client & server)
```

### Data Flow

1. User drops image → `POST /api/images/upload` → Multer saves to disk → Drizzle inserts `images` row
2. Client auto-triggers → `POST /api/images/:id/analyze` → base64 encodes image → DashScope API → inserts `terms` rows
3. Week navigation → `GET /api/weeks/:year/:week` → auto-creates week if missing → returns Week with nested images + terms

### Key Path Aliases

- Client: `@/` → `client/src/`, `@shared/` → `shared/` (configured in vite.config.ts + tsconfig.app.json)
- Server: `@shared/` → `shared/` (configured in tsconfig.json, resolved by tsx)

## Environment

Server requires a `.env` file (see `server/.env.example`):
- `DASHSCOPE_API_KEY` — Alibaba Cloud DashScope API key
- `PORT` — server port (default 3011)

Database is SQLite (`data.db` in `server/`), auto-created on first run. No external database setup needed.

## Design Notes

- All AI-generated terminology labels and descriptions are in **Chinese**
- The skeuomorphic theme uses CSS custom properties for a warm amber palette (see `client/src/index.css`)
- Fonts: Caveat (handwritten), Playfair Display (serif), Noto Sans SC (Chinese)
- Card layout is a deterministic 3x3 grid using seeded random rotation and anchor decorations (`slotConfig.ts`)
- Week-based navigation with page-flip animations (Framer Motion `AnimatePresence` with 3D rotation)
