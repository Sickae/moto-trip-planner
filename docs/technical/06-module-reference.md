# Backend Module Reference

All modules live under `apps/api/src/modules/`. Each module is self-contained and only exposes services explicitly declared in its `exports` array.

---

## AuthModule

**Path:** `src/modules/auth/`
**Exports:** `ClerkGuard`, `CurrentUser` decorator

### ClerkGuard

`CanActivate` implementation for Fastify. Applied at controller level with `@UseGuards(ClerkGuard)`.

**Validation logic:**
1. Reads `Authorization: Bearer <token>` header
2. Decodes JWT payload (does not verify signature yet — see TODO below)
3. Extracts `sub` claim as `externalId`, optional `email` claim
4. Attaches `AuthenticatedUser` to `request.user`

**Development bypass** (`NODE_ENV=development`):
- Reads `x-user-id` and `x-user-email` headers
- No JWT required in development

**TODO (pre-production):** Replace naive JWT decode with JWKS signature verification using Clerk's public keys. This is a security requirement before any production deployment.

### CurrentUser Decorator

```typescript
@Get('me')
getMe(@CurrentUser() user: AuthenticatedUser) { ... }
```

Extracts `request.user` (set by ClerkGuard) as a typed parameter.

### AuthenticatedUser Interface

```typescript
interface AuthenticatedUser {
  externalId: string;   // Clerk user sub claim
  email?: string;       // Optional — may not be in JWT
}
```

---

## UsersModule

**Path:** `src/modules/users/`
**Exports:** `UsersService`
**Imported by:** TripsModule

### UsersService

```typescript
findOrCreate(externalId: string, email?: string): Promise<UserEntity>
```

The core provisioning method. Called on every authenticated request. Uses `INSERT ... ON CONFLICT DO NOTHING` semantics to safely handle concurrent first requests.

### UsersRepository

```typescript
findByExternalId(externalId: string): Promise<UserEntity | null>
findById(id: string): Promise<UserEntity | null>
```

---

## TripsModule

**Path:** `src/modules/trips/`
**Imports:** `UsersModule`, `RoutingModule`, `RoutesModule`
**Exports:** `TripsService`, `TripsRepository` (for GpxModule)

The core domain module. Manages the full lifecycle of trips and waypoints.

### TripsController

All endpoints protected by `ClerkGuard`. See [API Reference](./03-api-reference.md) for full endpoint documentation.

```
POST   /api/trips
GET    /api/trips
GET    /api/trips/:id
PATCH  /api/trips/:id
DELETE /api/trips/:id

DELETE /api/trips/:id/waypoints
POST   /api/trips/:id/waypoints
DELETE /api/trips/:id/waypoints/:waypointId
PATCH  /api/trips/:id/waypoints/reorder

POST   /api/trips/:id/compute-route
```

### TripsService

Key methods:

| Method | Description |
|---|---|
| `create(user, dto)` | Calls `UsersService.findOrCreate`, creates Trip in DRAFT status |
| `findAll(user)` | Returns all trips for user, sorted by updatedAt DESC |
| `findOne(tripId, user)` | Loads trip + waypoints; throws 404 if not found or wrong owner |
| `update(tripId, user, dto)` | Updates metadata fields; re-sequences tags array |
| `remove(tripId, user)` | Cascades to waypoints + routes via DB constraint |
| `addWaypoint(tripId, user, dto)` | Appends waypoint at position = current length |
| `removeWaypoint(tripId, waypointId, user)` | Deletes waypoint, re-sequences remaining |
| `reorderWaypoints(tripId, user, orderedIds)` | Updates all position values in one transaction |
| `clearWaypoints(tripId, user)` | Deletes all waypoints for a trip |
| `computeRoute(tripId, user)` | Orchestrates route computation (see [Routing Engine](./05-routing-engine.md)) |

### TripsRepository

Raw TypeORM queries. Separates DB access from business logic.

| Method | Description |
|---|---|
| `findAllByUser(userId)` | SELECT trips WHERE user_id = $1 ORDER BY updated_at DESC |
| `findOneWithWaypoints(tripId)` | JOIN trips + waypoints ORDER BY position ASC |
| `save(trip)` | INSERT or UPDATE |
| `delete(tripId)` | DELETE (cascades) |

### TripsMapper

Pure serialization functions (no DB access, no side effects).

```typescript
serializeWaypoint(entity: WaypointEntity): Waypoint
serializeWaypoints(entities: WaypointEntity[]): Waypoint[]
```

Converts DB entity (flat longitude/latitude columns) to GeoJSON Point format required by the API response.

### DTOs

| DTO | Used by |
|---|---|
| `CreateTripDto` | POST /api/trips |
| `UpdateTripDto` | PATCH /api/trips/:id |
| `AddWaypointDto` | POST /api/trips/:id/waypoints |
| `ReorderWaypointsDto` | PATCH /api/trips/:id/waypoints/reorder |

---

## RoutesModule

**Path:** `src/modules/routes/`
**Exports:** `RoutesService`
**Imported by:** TripsModule

Thin module — stores and retrieves computed route snapshots.

### RoutesController

```
GET /api/routes/:id
```

Returns a route by ID. No ownership check (route IDs are opaque UUIDs; access is via trip ownership).

### RoutesService

```typescript
findOne(routeId: string): Promise<RouteEntity | null>
save(route: Partial<RouteEntity>): Promise<RouteEntity>
```

---

## RoutingModule

**Path:** `src/modules/routing/`
**Exports:** `RoutingService`
**Imported by:** TripsModule

The routing abstraction layer. See [Routing Engine](./05-routing-engine.md) for full documentation.

### RoutingService

```typescript
computeRoute(request: RoutingRequest): Promise<RouteResult>
```

Selects adapter by `request.mode`, delegates, logs timing.

### ValhallaAdapter

```typescript
route(request: RoutingRequest): Promise<RouteResult>
```

HTTP client for the Valhalla engine. Builds costing parameters, decodes polyline6, maps response to `RouteResult`.

---

## GpxModule

**Path:** `src/modules/gpx/`
**Imports:** `TripsModule`

### GpxController

Nested under `/api/trips/:id/gpx`:

```
POST /api/trips/:id/gpx/import
GET  /api/trips/:id/gpx/export
```

### GpxService

**`importGpx(tripId, user, dto)`**
1. Verifies trip ownership via `TripsService.findOne`
2. Parses GPX XML using `@moto/utils` `parseGpx()`
3. Samples coordinates down to ≤20 waypoints (even sampling, preserving start/end)
4. Clears existing waypoints via `TripsService.clearWaypoints`
5. Creates waypoints with labels "Start", "End", and numbered intermediates
6. Saves `GpxAsset` record with metadata

**`exportGpx(tripId, user)`**
1. Loads trip via `TripsService.findOne`
2. Validates `activeRouteId` exists
3. Loads route via TypeORM
4. Builds GPX 1.1 XML from route geometry coordinates
5. Returns XML string + sanitized filename

**Sampling algorithm:** Selects `n = min(coordinates.length, 20)` evenly-spaced indices, always including index 0 (start) and the last index (end).

---

## HealthModule

**Path:** `src/modules/health/`

```
GET /api/health → { status: "ok", timestamp: "..." }
```

No auth, no dependencies. Used by Docker health checks and uptime monitors.

---

## Module Registration Order

```typescript
// app.module.ts imports in this order:
ConfigModule       // env vars
TypeOrmModule      // database connection
ThrottlerModule    // rate limiting
AuthModule
UsersModule
TripsModule        // depends on Users, Routing, Routes
RoutesModule
RoutingModule
GpxModule          // depends on Trips
HealthModule
```
