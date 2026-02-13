# MathSprint India

## Overview

MathSprint India is a mental math practice web application designed for Indian competitive exam students (SSC CGL, CHSL, Banking, Railway, UPSC Prelims). It generates random arithmetic questions across multiple topics (addition, subtraction, multiplication, division, percentage, square, cube, average, ratio, simplification, BODMAS) with multiple difficulty levels, timed gameplay, gamification features (streaks, scores, accuracy), and a premium dark-mode-first UI with glassmorphism effects and animations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (React SPA)
- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: `wouter` (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state; local React state for gameplay
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS
- **Animations**: Framer Motion for premium micro-interactions and transitions
- **Theming**: `next-themes` for dark/light mode toggle (dark is default)
- **SEO**: `react-helmet-async` for per-page document titles and meta tags
- **Styling**: Tailwind CSS with CSS variables for a fintech/edtech dark palette featuring neon-cyan primary and neon-magenta accent colors, glassmorphism cards, and animated mesh backgrounds
- **Fonts**: Outfit (display) and Manrope (body) from Google Fonts

### Question Engine (Client-Side)
- Questions are generated entirely on the client in `client/src/lib/mathEngine.ts`
- Supports all topic types and difficulty levels with smart wrong-answer generation
- No server round-trips needed for question generation — keeps gameplay fast

### Backend (Express 5)
- **Runtime**: Node.js with TypeScript, executed via `tsx`
- **Framework**: Express 5 with JSON body parsing
- **API Design**: Simple REST API defined in `shared/routes.ts` with Zod schemas for input validation and response typing
- **Build**: esbuild bundles the server for production; Vite builds the client
- **Dev Mode**: Vite dev server runs as middleware on the Express HTTP server with HMR

### API Routes
All routes are under `/api/stats`:
- `GET /api/stats` — Fetch user statistics
- `PUT /api/stats` — Upsert (update) user statistics
- `POST /api/stats/reset` — Reset all stats to defaults

### Shared Code (`shared/`)
- `shared/schema.ts` — Drizzle ORM table definitions, Zod schemas, and TypeScript types shared between client and server
- `shared/routes.ts` — API route definitions with paths, methods, Zod input/output schemas

### Database
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (connection via `DATABASE_URL` environment variable)
- **Schema**: Single `user_stats` table tracking high score, best streak, total attempted/correct, and daily challenge state
- **Migrations**: Use `npm run db:push` (drizzle-kit push) to sync schema to database
- **Storage Layer**: `server/storage.ts` implements `DatabaseStorage` class with get/upsert/reset operations

### Data Resilience
- Stats are persisted to the PostgreSQL database via the API
- Client maintains a localStorage fallback (`client/src/lib/storage.ts`) so progress isn't lost if the backend is temporarily unavailable
- Stats merging logic handles partial updates gracefully

### Key Design Decisions
1. **Client-side question generation** — Eliminates latency for gameplay; server only handles persistence
2. **Single user_stats row** — No authentication system; the app uses a single stats record (could be extended to multi-user with sessions)
3. **Shared Zod schemas** — Type safety enforced end-to-end between client and server, reducing runtime errors
4. **Dark-mode-first design** — Matches target audience preference; CSS variables make theme switching seamless

## External Dependencies

### Database
- **PostgreSQL** — Required. Connection string must be in `DATABASE_URL` environment variable. Provision a PostgreSQL database before running.

### Key NPM Packages
- `drizzle-orm` + `drizzle-kit` — ORM and migration tooling for PostgreSQL
- `express` v5 — HTTP server framework
- `@tanstack/react-query` — Async state management
- `framer-motion` — Animation library
- `next-themes` — Theme management (dark/light)
- `react-helmet-async` — Document head management
- `wouter` — Client-side routing
- `zod` + `drizzle-zod` — Runtime validation and schema generation
- `connect-pg-simple` — PostgreSQL session store (available but sessions not currently active)
- shadcn/ui ecosystem (Radix UI, Tailwind CSS, class-variance-authority, clsx, tailwind-merge)

### Development Tools
- `vite` — Frontend build and dev server
- `tsx` — TypeScript execution for the server
- `esbuild` — Production server bundling
- `@replit/vite-plugin-runtime-error-modal` — Dev error overlay
- `@replit/vite-plugin-cartographer` and `@replit/vite-plugin-dev-banner` — Replit-specific dev plugins

### No External APIs
- No third-party APIs are used (no AI services, no payment processors, no analytics). All math question generation is self-contained.