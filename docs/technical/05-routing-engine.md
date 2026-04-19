# Routing Engine

## Overview

All route computation flows through the `RoutingService` abstraction layer. This layer selects the appropriate routing adapter based on the trip's `routingMode` and hides engine-specific request/response formats from the rest of the application.

```
TripsService.computeRoute()
    └── RoutingService.computeRoute(request: RoutingRequest)
            ├── on_road  → ValhallaAdapter
            └── off_road → ValhallaAdapter (mountain bicycle costing)
            └── off_road → BRouterAdapter  (Phase 3 — not yet implemented)
```

---

## RoutingService

**File:** `apps/api/src/modules/routing/routing.service.ts`

```typescript
interface RoutingRequest {
  waypoints: Array<{ longitude: number; latitude: number }>;
  mode: RoutingMode;  // "on_road" | "off_road" | "mixed"
}

interface RouteResult {
  geometry: GeoLineStringWithElevation;
  bbox: BoundingBox;
  distanceMeters: number;
  estimatedDurationSeconds: number;
  legs: RouteLeg[];
}
```

The service logs computation timing (`route computed in Xms`) for observability. No retry logic is currently implemented — Valhalla failures propagate as 502 errors.

---

## Valhalla Adapter

**File:** `apps/api/src/modules/routing/adapters/valhalla.adapter.ts`

Calls `POST http://valhalla:8002/route` with motorcycle-specific costing parameters.

### On-Road Costing (`on_road` mode)

```json
{
  "costing": "motorcycle",
  "costing_options": {
    "motorcycle": {
      "use_highways": 0.1,
      "use_tolls": 0.0,
      "use_trails": 0.5
    }
  }
}
```

| Parameter | Value | Effect |
|---|---|---|
| `use_highways` | 0.1 | Strongly avoids motorways — routes prefer scenic roads |
| `use_tolls` | 0.0 | Never routes through toll roads |
| `use_trails` | 0.5 | Neutral to unpaved trails |

### Off-Road Costing (`off_road` mode)

```json
{
  "costing": "bicycle",
  "costing_options": {
    "bicycle": {
      "bicycle_type": "Mountain",
      "use_roads": 0.1,
      "use_hills": 0.5,
      "use_ferry": 0.0
    }
  }
}
```

**Why bicycle costing for off-road?** Valhalla's `motorcycle` costing is biased toward paved roads. Mountain bicycle costing respects unpaved tracks and trails that motorcycles can use. `use_roads: 0.1` ensures the route prefers dirt/gravel over tarmac.

### Polyline Decoding

Valhalla returns route geometry as an encoded polyline with **precision 6** (not the standard 5). The adapter includes a custom `decodePolyline6()` method to convert this to `[lon, lat, elev][]` coordinate arrays.

---

## Routing Constants

**File:** `apps/api/src/modules/routing/routing.constants.ts`

```typescript
const VALHALLA_MOTO_COSTING = "motorcycle";
const MOTO_USE_HIGHWAYS = 0.1;
const MOTO_USE_TOLLS = 0.0;
const MOTO_USE_TRAILS = 0.5;
const VALHALLA_OFFROAD_COSTING = "bicycle";
const OFFROAD_BICYCLE_TYPE = "Mountain";
const OFFROAD_USE_ROADS = 0.1;
```

All Valhalla costing values are named constants — never use magic numbers in routing logic.

---

## Elevation Profile

After Valhalla returns the route geometry (which includes elevation from DEM data), `buildElevationProfile()` from `@moto/utils` processes the coordinates:

```typescript
function buildElevationProfile(
  coordinates: [lon: number, lat: number, elev: number][]
): ElevationProfile
```

**Algorithm:**
1. Compute cumulative distance between consecutive points (Haversine formula)
2. Accumulate total ascent/descent (sum positive/negative elevation deltas)
3. Find min/max elevation across all points
4. Sample at most 100 evenly-spaced points for the UI chart

**Output:**
```typescript
{
  totalAscentMeters: number;
  totalDescentMeters: number;
  maxElevationMeters: number;
  minElevationMeters: number;
  samples: [distanceMeters: number, elevationMeters: number][];
}
```

---

## Valhalla Infrastructure

**Docker service:** `valhalla` in `docker/docker-compose.dev.yml`
**Image:** `ghcr.io/gis-ops/docker-valhalla/valhalla:latest`
**Port:** 8002
**Data volume:** `valhalla_data`

### Tile Building

On first startup, Valhalla downloads the configured OSM PBF file and builds routing tiles. The default config uses Hungary (`hungary-latest.osm.pbf` from Geofabrik). This process takes 10–30 minutes.

To use a different region, update the `tile_urls` environment variable in `docker-compose.dev.yml`.

### Health Check

```bash
curl http://localhost:8002/status
# → {"version":"3.x.x","tileset_last_modified":...,"has_tiles":true,...}
```

Valhalla is ready when `has_tiles: true`.

### Valhalla API Format

The adapter sends requests in this format:
```json
{
  "locations": [
    {"lon": 13.404954, "lat": 52.520008},
    {"lon": 11.576124, "lat": 48.137154}
  ],
  "costing": "motorcycle",
  "costing_options": { ... },
  "directions_options": {"units": "kilometers"},
  "elevation_interval": 30
}
```

`elevation_interval: 30` requests elevation samples every 30 meters along the route.

---

## Adding a New Routing Adapter (Phase 3)

To add BRouter or GraphHopper for off-road routing:

1. Create `apps/api/src/modules/routing/adapters/brouter.adapter.ts`
2. Implement the same `route(request: RoutingRequest): Promise<RouteResult>` interface
3. Add `BRouterAdapter` to `RoutingModule` providers
4. Inject it into `RoutingService`
5. In `RoutingService.computeRoute()`, select adapter by mode:
   ```typescript
   const adapter = mode === RoutingMode.OFF_ROAD
     ? this.brouterAdapter
     : this.valhallaAdapter;
   ```

No changes needed in `TripsService` or any other module.

---

## Known Limitations

- **Elevation accuracy** depends on Valhalla's bundled DEM data; separate DEM enrichment (Phase 3) will improve this.
- **Off-road routing** currently uses bicycle costing as a proxy — BRouter provides better trail data.
- **No route alternatives** — Valhalla supports alternative routes; this is not yet exposed.
- **No waypoint snapping feedback** — `isSnapToRoad` flag is stored but not yet used to modify routing behavior.
