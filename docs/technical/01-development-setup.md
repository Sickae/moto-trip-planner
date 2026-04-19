# Development Setup Guide

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | 20+ | https://nodejs.org |
| pnpm | 9+ | `npm install -g pnpm` |
| Docker Desktop | Latest | https://docker.com |
| Git | Latest | https://git-scm.com |

---

## 1. Clone & Install

```bash
git clone <repo-url> moto-trip-planner
cd moto-trip-planner
pnpm install
```

pnpm workspaces automatically installs dependencies for all packages (`apps/web`, `apps/api`, `packages/types`, `packages/utils`).

---

## 2. Environment Variables

Create environment files for the API:

```bash
# apps/api/.env
DATABASE_URL=postgresql://moto:moto_dev@localhost:5433/moto_dev
REDIS_URL=redis://localhost:6379
VALHALLA_URL=http://localhost:8002
CLERK_SECRET_KEY=sk_test_...
PORT=3001
NODE_ENV=development
```

Create environment files for the web app:

```bash
# apps/web/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/map
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/map
NEXT_PUBLIC_MAPLIBRE_STYLE=https://api.maptiler.com/maps/outdoor-v2/style.json?key=<maptiler-key>
```

### Getting API Keys

- **Clerk:** Sign up at https://clerk.com, create an app, copy the publishable + secret keys.
- **MapTiler:** Sign up at https://maptiler.com, create an API key with Maps access.

---

## 3. Start Infrastructure Services

```bash
docker-compose -f docker/docker-compose.dev.yml up -d
```

This starts:
- **PostgreSQL 16 + PostGIS** on port `5433`
- **Redis 7** on port `6379`
- **Valhalla routing engine** on port `8002`

### Wait for Valhalla

Valhalla downloads and builds OSM tiles on first run — this can take **10–30 minutes** depending on region size. The default config downloads Hungary OSM data. To change the region, edit `docker/docker-compose.dev.yml`:

```yaml
environment:
  - tile_urls=https://download.geofabrik.de/europe/germany-latest.osm.pbf
```

Check Valhalla status:
```bash
curl http://localhost:8002/status
```

---

## 4. Run Database Migrations

```bash
pnpm --filter api migration:run
```

This executes `apps/api/src/database/migrations/1745000000000-InitialSchema.ts` via TypeORM, creating all tables with indexes and foreign keys.

---

## 5. Start Development Servers

In separate terminals:

```bash
# Terminal 1 — Backend API (NestJS on port 3001)
pnpm --filter api dev

# Terminal 2 — Frontend (Next.js on port 3000)
pnpm --filter web dev
```

Open http://localhost:3000 in your browser.

---

## 6. API Documentation (Swagger)

The backend auto-generates OpenAPI docs at:

```
http://localhost:3001/api/docs
```

---

## 7. Development Auth Bypass

For local testing without Clerk, the `ClerkGuard` accepts dev headers when `NODE_ENV=development`:

```bash
curl -H "x-user-id: local-user-1" \
     -H "x-user-email: dev@example.com" \
     http://localhost:3001/api/trips
```

This bypasses JWT verification and auto-provisions a user with the given externalId.

---

## 8. Running Tests

```bash
# All tests
pnpm test

# Backend only (Jest)
pnpm --filter api test

# Frontend only (Vitest)
pnpm --filter web test

# E2E (Playwright) — requires running services
pnpm --filter web test:e2e
```

---

## 9. Building for Production

```bash
# Build all packages
pnpm build

# Build individual apps
pnpm --filter api build
pnpm --filter web build
```

---

## 10. Useful Commands

```bash
# Generate a new DB migration (after entity changes)
pnpm --filter api migration:generate src/database/migrations/MigrationName

# Check TypeScript across all packages
pnpm typecheck

# Lint all packages
pnpm lint

# Format code
pnpm format
```

---

## Troubleshooting

### Port conflicts
The project uses non-standard ports to avoid conflicts:
- API: 3001
- PostgreSQL: **5433** (not 5432)
- Redis: 6379
- Valhalla: 8002

### Valhalla not responding
Valhalla builds routing tiles on first start. Check container logs:
```bash
docker logs moto-valhalla -f
```

### Database connection refused
Ensure Docker is running and postgres container is healthy:
```bash
docker ps
docker exec moto-postgres pg_isready
```

### pnpm workspace resolution errors
Rebuild the shared packages first:
```bash
pnpm --filter @moto/types build
pnpm --filter @moto/utils build
```
