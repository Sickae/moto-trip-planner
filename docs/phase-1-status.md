# Phase 1 — MVP Status

**Phase goal:** Deliver a usable motorcycle trip planning experience: map view, moto-optimized routing, elevation profile, GPX import/export, and trip saving.

---

## Feature Status

### Core Trip Management

| Feature | Status | Notes |
|---|---|---|
| Create trip | Done | POST /api/trips |
| List trips | Done | GET /api/trips |
| Load saved trip | Done | GET /api/trips/:id via ?tripId URL param |
| Update trip title/mode | Done | PATCH /api/trips/:id |
| Delete trip | Done | Cascades to waypoints + routes |

### Waypoint Management

| Feature | Status | Notes |
|---|---|---|
| Add waypoint by map click | Done | ClickToAddWaypoint component |
| Remove waypoint | Done | Sidebar × button or double-click marker |
| Reorder waypoints (drag-drop) | Done | @dnd-kit, PATCH .../waypoints/reorder |
| Clear all waypoints | Done | DELETE .../waypoints |
| Waypoint markers on map | Done | Custom HTML markers: S / N / E |
| Snap to road toggle | Partial | `isSnapToRoad` stored but not yet applied to routing |

### Routing

| Feature | Status | Notes |
|---|---|---|
| On-road routing | Done | Valhalla motorcycle costing |
| Avoids motorways / tolls | Done | use_highways=0.1, use_tolls=0.0 |
| Off-road routing | Partial | Bicycle/Mountain costing used as proxy; BRouter not yet integrated |
| Routing abstraction layer | Done | RoutingService + ValhallaAdapter |
| Route visualisation | Done | Orange GeoJSON line on MapLibre |
| Auto-fit map to route | Done | fitBounds on route set |

### Elevation

| Feature | Status | Notes |
|---|---|---|
| Elevation data from routing | Done | Valhalla DEM-enriched geometry |
| Elevation profile computation | Done | buildElevationProfile() in @moto/utils |
| Elevation chart (frontend) | Done | Recharts AreaChart |
| Total ascent / descent display | Done | Sidebar stats + elevation panel stats bar |
| Elevation panel (collapsible) | Done | Bottom overlay with toggle |

### GPX

| Feature | Status | Notes |
|---|---|---|
| GPX file import | Done | Parses GPX 1.1, samples to ≤20 waypoints |
| GPX file export | Done | Exports active route as GPX 1.1 |
| GPX asset audit log | Done | gpx_assets table |
| Full-fidelity GPX (no sampling) | Not done | Phase 1 limits to 20 waypoints |

### Authentication & Users

| Feature | Status | Notes |
|---|---|---|
| Clerk integration | Done | JWT auth, dark theme, user button |
| User auto-provisioning | Done | findOrCreate on first request |
| Route protection (middleware) | Done | clerkMiddleware() on all non-auth routes |
| Ownership enforcement | Done | All trip operations verify user ownership |
| JWT signature verification | TODO | Dev-mode bypass only; must add JWKS verify before prod |

### Map Interface

| Feature | Status | Notes |
|---|---|---|
| MapLibre GL JS map | Done | MapTiler Outdoor v2 style |
| Waypoint markers | Done | Custom HTML, position-coloured |
| Route line | Done | Orange, 4px |
| Map navigation controls | Done | Zoom + compass |
| Click-to-add interaction | Done | |

### Infrastructure

| Feature | Status | Notes |
|---|---|---|
| PostgreSQL + PostGIS | Done | Via Docker |
| Redis | Running | Container up; queues not yet used |
| Valhalla routing engine | Done | Docker, Hungary tiles by default |
| DB migrations | Done | TypeORM migration runner |
| Swagger / OpenAPI | Done | /api/docs |
| Rate limiting | Done | 10 req/60s global throttle |
| Input validation | Done | class-validator DTOs |

---

## Known Issues & Technical Debt

| Issue | Priority | Notes |
|---|---|---|
| ClerkGuard lacks JWKS signature verification | **High** | Must fix before production deployment |
| Off-road routing uses bicycle proxy | Medium | Replace with BRouter in Phase 3 |
| Route geometry stored as JSONB, not PostGIS | Medium | Migrate to `GEOMETRY(LineStringZ)` in Phase 3 |
| Tags stored as comma-separated string | Low | Fine for MVP; migrate to array for queries |
| Redis is running but unused | Low | Reserved for background job queues in Phase 2 |
| GPX import limited to 20 waypoints | Low | UX limitation; acceptable for MVP |
| No mobile responsive layout | Low | Phase 2 target |
| useComputeRoute debounce 800ms may feel slow | Low | Tunable constant |

---

## Phase 2 Readiness

The following groundwork is already in place for Phase 2:

- `BikeProfile` type defined in `@moto/types`
- `bike_profile_id` column exists on `trips` table (nullable)
- `POI` type defined (POICategory enum: fuel, mechanic, tyre_shop, viewpoint, etc.)
- `RideReport` type defined (for Phase 4)
- `RouteWarning` enum defined (STEEP_GRADIENT, LOW_FUEL, etc.)
- `RouteSegment` type defined (surface type per segment)
- Redis running (ready for background job queues)
