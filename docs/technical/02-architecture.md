# Architecture Overview

## System Diagram

```
┌───────────────────────────────────────────────────────────┐
│                         Browser                           │
│                                                           │
│  ┌───────────────────────────────────────────────────┐    │
│  │              Next.js 14 App (Port 3000)           │    │
│  │                                                   │    │
│  │  ┌──────────────┐  ┌──────────────────────────┐   │    │
│  │  │  MapShell    │  │   Zustand Stores         │   │    │
│  │  │  ├ MapView   │  │   ├ useMapStore          │   │    │
│  │  │  ├ Sidebar   │  │   ├ useTripStore         │   │    │
│  │  │  └ Elevation │  │   ├ useWaypointStore     │   │    │
│  │  │    Panel     │  │   └ useRouteStore        │   │    │
│  │  └──────────────┘  └──────────────────────────┘   │    │
│  └───────────────────────────────────────────────────┘    │
│                            │ fetch /api/*                 │
└────────────────────────────┼──────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                    NestJS API (Port 3001)                   │
│                                                             │
│  ┌─────────┐  ┌─────────┐  ┌──────────┐  ┌─────────────┐    │
│  │  Auth   │  │  Trips  │  │  Routes  │  │     GPX     │    │
│  │ Module  │  │ Module  │  │  Module  │  │   Module    │    │
│  └─────────┘  └────┬────┘  └────┬─────┘  └─────────────┘    │
│                    │            │                           │
│              ┌─────▼────────────▼───┐                       │
│              │    Routing Module    │                       │
│              │  (RoutingService)    │                       │
│              └──────────┬───────────┘                       │
└─────────────────────────┼───────────────────────────────────┘
                          │
        ┌─────────────────┼──────────────────┐
        │                 │                  │
┌───────▼──────┐  ┌───────▼──────┐  ┌───────▼──────┐
│  PostgreSQL  │  │    Redis     │  │   Valhalla   │
│  + PostGIS   │  │    Cache     │  │   Routing    │
│  (Port 5433) │  │  (Port 6379) │  │  (Port 8002) │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## Architectural Style

**Modular Monolith** — All backend logic lives in a single NestJS process organized into domain modules. Module boundaries are enforced via NestJS dependency injection; modules can only access other modules' services by explicitly importing them.

This approach enables:
- Fast local development (single process, simple debugging)
- Clear domain separation (each module owns its data and logic)
- Easy future extraction into microservices at module boundaries

---

## Key Architectural Decisions

### 1. Trip vs Route Separation

The most important domain design decision: **user intent is separate from computed result**.

| Concept | Entity | Mutability | Contents |
|---|---|---|---|
| User intent | `Trip` | Mutable | Waypoints, preferences, routing mode |
| Computed result | `Route` | Immutable snapshot | Geometry, elevation, stats, warnings |

A Trip can have many Routes over time (each `computeRoute` call creates a new Route). The Trip tracks `activeRouteId` pointing to the most recent one.

**Why:** Users edit trips iteratively. We need to preserve computed route history without confusing it with the user's current editing state.

### 2. Routing Abstraction Layer

```
TripsService
    └── RoutingService.computeRoute(request)
            └── ValhallaAdapter.route(request)    (current)
            └── BRouterAdapter.route(request)     (Phase 3 — off-road)
```

Business logic never calls Valhalla directly. The `RoutingService` facade:
- Selects the correct adapter based on `RoutingMode`
- Logs timing for observability
- Can add retry/fallback logic without changing callers

### 3. Ownership Enforcement Pattern

Every user-scoped operation follows this pattern:
```typescript
const trip = await this.tripsService.findOne(tripId);
if (trip.userId !== user.id) throw new NotFoundException();
```

`NotFoundException` is used intentionally (not `ForbiddenException`) to avoid leaking resource existence to unauthorized callers.

### 4. User Auto-Provisioning

There is no explicit "create account" API call. On every authenticated request, the backend calls `UsersService.findOrCreate(externalId, email)`. This means:
- First request after Clerk signup auto-creates the local user record
- No signup webhook or background sync needed
- External identity (Clerk) is decoupled from internal identity (UUID)

### 5. Waypoint Position Sequencing

Waypoints store an integer `position` field (0-indexed). All operations that modify the list re-sequence positions:
- **Add:** position = current length
- **Remove:** re-sequence remaining waypoints in order
- **Reorder:** full re-sequence from provided ordered ID array

The frontend uses `@dnd-kit` for drag-and-drop and sends the final `orderedIds` array to `PATCH /api/trips/:id/waypoints/reorder`.

---

## Data Flow: Compute Route

```
User clicks "Compute Route"
    │
    ▼
WaypointList (frontend)
  1. POST /api/trips (if no current trip)
  2. POST /api/trips/:id/waypoints (for each waypoint)
  3. POST /api/trips/:id/compute-route
    │
    ▼
TripsController.computeRoute()
    │
    ▼
TripsService.computeRoute()
  1. Load trip with waypoints
  2. Validate ≥2 waypoints
  3. RoutingService.computeRoute(waypoints, routingMode)
    │
    ▼
ValhallaAdapter.route()
  - POST http://valhalla:8002/route
  - Costing: "motorcycle" (on_road) or "bicycle/mountain" (off_road)
  - Returns: encoded polyline + summary
    │
    ▼
TripsService.computeRoute() (continued)
  4. Decode polyline → [lon, lat, elev][] coordinates
  5. buildElevationProfile(coordinates)
  6. Create RouteEntity with geometry, bbox, elevation, stats
  7. Update trip.activeRouteId
    │
    ▼
Frontend receives RouteEntity
  - useRouteStore.setRoute(route)
  - RouteLayer renders orange line on map
  - ElevationPanel shows profile chart
```

---

## Module Dependency Graph

```
AppModule
├── AuthModule          (standalone — exports ClerkGuard, CurrentUser)
├── UsersModule         (exports UsersService)
├── TripsModule         (imports UsersModule, RoutingModule, RoutesModule)
│   └── depends on: UsersService, RoutingService, RoutesService
├── RoutesModule        (exports RoutesService)
├── RoutingModule       (exports RoutingService — wraps ValhallaAdapter)
├── GpxModule           (imports TripsModule)
│   └── depends on: TripsService, TripsRepository
└── HealthModule        (standalone)
```

---

## Frontend State Architecture

State is split across four Zustand stores, each owning a distinct concern:

| Store | State | Key Methods |
|---|---|---|
| `useMapStore` | MapLibre instance, viewport | `setMap()`, `flyTo()` |
| `useTripStore` | trips list, currentTrip | `setCurrentTrip()`, CRUD |
| `useWaypointStore` | waypoints[] | `addWaypoint()`, `reorderWaypoints()` |
| `useRouteStore` | activeRoute, isComputing | `setRoute()`, `clearRoute()` |

Stores communicate indirectly through React component logic (no store-to-store subscriptions). The `useComputeRoute` hook bridges `useWaypointStore` + `useTripStore` → triggers route computation.

---

## Authentication Flow

```
Browser                    Next.js                    NestJS
   │                          │                          │
   │── sign in ──────────────▶│ Clerk handles auth       │
   │◀─ session cookie ────────│                          │
   │                          │                          │
   │── GET /map ─────────────▶│                          │
   │                          │ middleware.ts            │
   │                          │ clerkMiddleware()        │
   │                          │ protects all routes      │
   │◀─ page HTML ─────────────│                          │
   │                          │                          │
   │── API request ──────────▶│ useAuth().getToken()     │
   │                          │── POST /api/trips ──────▶│
   │                          │  Authorization: Bearer   │
   │                          │                          │── ClerkGuard
   │                          │                          │   verifies JWT
   │                          │                          │   extracts sub claim
   │                          │                          │── UsersService.findOrCreate()
   │                          │                          │── handler logic
   │◀─ response ──────────────│◀─ response ──────────────│
```

---

## Non-Functional Properties

### Rate Limiting
Global throttle: 10 requests per 60 seconds per IP (configured in `AppModule` via `@nestjs/throttler`).

### CORS
API permits requests from `http://localhost:3000` in development. Configure `CORS_ORIGIN` env var for production.

### Validation
All incoming DTOs are validated by NestJS's global `ValidationPipe` using `class-validator` decorators. Invalid requests return HTTP 400 with field-level error details.

### Error Handling
- `NotFoundException` → 404
- `UnauthorizedException` → 401
- `BadRequestException` → 400 (also from ValidationPipe)
- Routing engine failures → 502 with descriptive message
- Unhandled errors → 500 (logged, not exposed to client)
