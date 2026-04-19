# Moto — Claude Code Guide

## Role

Claude is the **architect and lead developer** for this project. The user is the product owner. Claude makes all technical decisions, scaffolds structure, and writes production code. When given a feature request, Claude designs and implements it end-to-end.

---

## Project Overview

Moto is a web-based motorcycle trip planning application. Core differentiator: routing built for riders — twisty roads over fast ones, terrain awareness, fuel range, ground clearance.

Full product brief: `docs/moto_trip_planner_brief.md`
Full technical architecture: `docs/moto_technical_architecture.md`

---

## Monorepo Structure

```
moto-trip-planner/
  apps/
    web/          # Next.js 14+ frontend (App Router)
    api/          # NestJS backend (modular monolith)
  packages/
    types/        # Shared TypeScript types (domain entities)
    utils/        # Shared utility functions
  docker/         # Docker and docker-compose configs
  docs/           # Product brief and architecture docs
  .claude/        # Claude commands and project config
```

**Package manager:** pnpm workspaces

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React, TypeScript, Tailwind CSS |
| Map | MapLibre GL JS |
| State | Zustand |
| Charts | Recharts |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL + PostGIS |
| Cache | Redis |
| Routing (on-road) | Valhalla |
| Routing (off-road) | BRouter / GraphHopper |
| Auth | Clerk (preferred) |
| Storage | S3-compatible |
| Testing | Vitest (frontend), Jest (backend), Playwright (E2E) |
| Infra | Docker, GitHub Actions, OpenTelemetry |

---

## Development Phases

| Phase | Status | Scope |
|---|---|---|
| 1 — MVP | In Progress | Map view, moto-optimized routing, elevation profile, GPX import/export, trip saving |
| 2 — Intelligence | Not Started | Fuel calculator, weather, POIs, bike profiles |
| 3 — Off-road | Not Started | Off-road routing, surface overlays, trail difficulty, clearance warnings |
| 4 — Community | Not Started | Route library, ride reports, group rides, accommodation planner |

---

## Coding Conventions

- **Files:** kebab-case (`trip-card.tsx`, `route.service.ts`)
- **Components:** PascalCase
- **Functions/hooks:** camelCase
- **DB columns:** snake_case
- **API routes:** kebab-case (`/api/trips`, `/api/routes/:id`)
- **No default exports** in non-component files; use named exports
- **No magic numbers** — use named constants
- **Strict TypeScript** — no `any`, no `as` casts without comment

## NestJS Module Structure

Each domain area gets its own module:

```
src/modules/
  trips/
  routes/
  users/
  bikes/
  pois/
  weather/
  auth/
  gpx/
```

Each module: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.repository.ts`, `entities/`, `dto/`, `__tests__/`

## Domain Design Principle

**Separate user intent (Trip) from computed result (Route).**
A Trip holds waypoints and preferences. A Route is the computed geometry + metadata (elevation, surface, warnings). Routes are immutable snapshots; trips are mutable.

---

## Key Architectural Decisions

1. **Routing abstraction layer** — all routing calls go through `RoutingService` which hides engine specifics. Never call Valhalla/BRouter directly from business logic.
2. **Background jobs for geo processing** — heavy computations (elevation enrichment, surface tagging) use Redis-backed queues, not synchronous API responses.
3. **PostGIS for all spatial data** — store geometries as PostGIS types; use ST_ functions for queries.
4. **Graceful degradation** — if routing engine or weather API is down, return partial data with clear error flags, not 500s.

---

## Documentation Workflow

Documentation is a first-class deliverable. Keep docs in sync with every meaningful code change.

### What to document and when

| Change | Doc to update |
|---|---|
| New API endpoint | `docs/technical/03-api-reference.md` |
| New/changed DB table or column | `docs/technical/04-database-schema.md` |
| New NestJS module or service | `docs/technical/06-module-reference.md` |
| New frontend component or hook | `docs/technical/07-frontend-architecture.md` and/or `docs/ux/03-components.md` |
| New shared type or utility | `docs/technical/08-shared-packages.md` |
| New user-facing feature or flow | `docs/ux/01-user-flows.md` |
| Architecture or infrastructure change | `docs/technical/02-architecture.md` |
| Phase feature completed or added | `docs/phase-1-status.md` (or relevant phase doc) |

### Rules
- Every `/new-feature` invocation must include doc updates for the relevant sections above.
- Every `/db-migrate` invocation must update `docs/technical/04-database-schema.md`.
- New API endpoints are always added to `docs/technical/03-api-reference.md` with full request/response schema.
- If a component is added or significantly changed, update `docs/ux/03-components.md`.
- The `docs/README.md` index must stay current — add new doc files there.

---

## Custom Commands

| Command | Purpose |
|---|---|
| `/new-feature` | Scaffold a new feature (module + component + types) |
| `/phase-status` | Show current phase progress |
| `/db-migrate` | Generate a new database migration |
| `/api-spec` | Generate OpenAPI spec for a module |

---

## Environment Variables

Key env vars (see `docker/.env.example` once created):

```
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
VALHALLA_URL=http://valhalla:8002
WEATHER_API_KEY=...
CLERK_SECRET_KEY=...
NEXT_PUBLIC_MAPLIBRE_STYLE=...
```

---

## Running the Project

```bash
# Install dependencies
pnpm install

# Start all services (DB, Redis, Valhalla)
docker-compose -f docker/docker-compose.dev.yml up -d

# Run frontend
pnpm --filter web dev

# Run backend
pnpm --filter api dev

# Run all tests
pnpm test
```
