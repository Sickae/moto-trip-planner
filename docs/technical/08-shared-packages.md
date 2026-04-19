# Shared Packages

Two shared packages live under `packages/` and are consumed by both `apps/api` and `apps/web`.

---

## @moto/types

**Path:** `packages/types/src/`
**Purpose:** Single source of truth for all domain entity types, enums, and GeoJSON primitives shared between frontend and backend.

### Enums (`enums.ts`)

```typescript
enum RoutingMode {
  ON_ROAD = "on_road",
  OFF_ROAD = "off_road",
  MIXED = "mixed"
}

enum TripStatus {
  DRAFT = "draft",
  PLANNED = "planned",
  COMPLETED = "completed",
  ARCHIVED = "archived"
}

enum SurfaceType {
  ASPHALT = "asphalt",
  CONCRETE = "concrete",
  GRAVEL = "gravel",
  DIRT = "dirt",
  SAND = "sand",
  MUD = "mud",
  ROCK = "rock",
  UNKNOWN = "unknown"
}

enum TrailDifficulty {
  EASY = "easy",
  MODERATE = "moderate",
  HARD = "hard",
  EXTREME = "extreme"
}

enum POICategory {
  FUEL = "fuel",
  MECHANIC = "mechanic",
  TYRE_SHOP = "tyre_shop",
  VIEWPOINT = "viewpoint",
  CAMPING = "camping",
  CAFE = "cafe",
  ACCOMMODATION = "accommodation",
  RALLY_POINT = "rally_point"
}

enum RouteWarning {
  STEEP_GRADIENT = "STEEP_GRADIENT",
  INSUFFICIENT_CLEARANCE = "INSUFFICIENT_CLEARANCE",
  LOW_FUEL = "LOW_FUEL",
  MOTORWAY_SEGMENT = "MOTORWAY_SEGMENT",
  SEASONAL_CLOSURE = "SEASONAL_CLOSURE",
  UNKNOWN_SURFACE = "UNKNOWN_SURFACE"
}
```

---

### GeoJSON Types (`geo/geojson.ts`)

```typescript
// Longitude, latitude (WGS84)
type GeoPoint = {
  type: "Point";
  coordinates: [number, number];
};

// Array of [lon, lat] pairs
type GeoLineString = {
  type: "LineString";
  coordinates: [number, number][];
};

// Array of [lon, lat, elevation] triples
type GeoLineStringWithElevation = {
  type: "LineString";
  coordinates: [number, number, number][];
};

type BoundingBox = {
  minLon: number;
  minLat: number;
  maxLon: number;
  maxLat: number;
};
```

---

### Domain Entities (`entities/`)

#### User (`entities/user.ts`)

```typescript
interface User {
  id: string;
  externalId: string;
  email?: string;
  displayName?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}
```

#### Trip (`entities/trip.ts`)

```typescript
interface Trip {
  id: string;
  userId: string;
  bikeProfileId?: string;
  title: string;
  description?: string;
  status: TripStatus;
  routingMode: RoutingMode;
  waypoints: Waypoint[];
  activeRouteId?: string;
  isPublic: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}
```

#### Waypoint (`entities/waypoint.ts`)

```typescript
interface Waypoint {
  id: string;
  tripId: string;
  position: number;
  location: GeoPoint;   // GeoJSON Point {type, coordinates: [lon, lat]}
  label?: string;
  notes?: string;
  isSnapToRoad: boolean;
}
```

#### Route (`entities/route.ts`)

```typescript
interface Route {
  id: string;
  tripId: string;
  routingMode: RoutingMode;
  distanceMeters: number;
  estimatedDurationSeconds: number;
  geometry: GeoLineStringWithElevation;
  bbox: BoundingBox;
  elevationProfile: ElevationProfile;
  segments: RouteSegment[];
  warnings: RouteWarning[];
  computedAt: string;
}

interface ElevationProfile {
  totalAscentMeters: number;
  totalDescentMeters: number;
  maxElevationMeters: number;
  minElevationMeters: number;
  // [distanceFromStartMeters, elevationMeters]
  samples: [number, number][];
}

interface RouteSegment {
  startIndex: number;       // Index into geometry.coordinates
  endIndex: number;
  surfaceType: SurfaceType;
  gradientPercent?: number;
  speedLimitKph?: number;
  isToll: boolean;
  isMotorway: boolean;
}
```

#### BikeProfile (`entities/bike-profile.ts`) — Phase 2

```typescript
interface BikeProfile {
  id: string;
  userId: string;
  name: string;
  make: string;
  model: string;
  year?: number;
  tankSizeLiters: number;
  fuelConsumptionLper100km: number;
  groundClearanceMm: number;
  tyreType: "road" | "enduro" | "adventure" | "trail";
  preferredSurfaces: SurfaceType[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}
```

#### POI (`entities/poi.ts`) — Phase 2

```typescript
interface POI {
  id: string;
  name: string;
  category: POICategory;
  location: GeoPoint;
  address?: string;
  phone?: string;
  url?: string;
  openingHours?: string;
  notes?: string;
  osmId?: string;
  updatedAt: string;
}
```

#### RideReport (`entities/ride-report.ts`) — Phase 4

```typescript
interface RideReport {
  id: string;
  routeId: string;
  userId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title?: string;
  body: string;
  surfaceConditions: SurfaceType[];
  photoKeys: string[];
  riddenAt: string;
  createdAt: string;
}
```

---

## @moto/utils

**Path:** `packages/utils/src/`
**Purpose:** Pure utility functions with no framework dependencies. Used in both API (Node.js) and web (browser).

---

### geo.ts

```typescript
/**
 * Compute a bounding box from an array of [lon, lat] coordinates.
 */
function bboxFromCoords(coords: [number, number][]): BoundingBox

/**
 * Convert meters to kilometers, rounded to 1 decimal place.
 * Example: metersToKm(1500) → 1.5
 */
function metersToKm(meters: number): number

/**
 * Format seconds into human-readable duration string.
 * Example: secondsToHms(5400) → "1h 30m"
 */
function secondsToHms(seconds: number): string

/**
 * Haversine great-circle distance between two points.
 * Returns distance in meters.
 */
function distanceBetweenPoints(
  lon1: number, lat1: number,
  lon2: number, lat2: number
): number
```

---

### gpx.ts

```typescript
/**
 * Parse a GPX 1.1 XML string into track coordinates.
 * Extracts <trk> → <trkseg> → <trkpt> structure.
 *
 * Returns:
 *   name: first track name if present
 *   coordinates: [lon, lat, elevation][] from all trkpt elements
 *
 * Throws if:
 *   - Root element is not <gpx>
 *   - No <trk> or <trkseg> found
 */
function parseGpx(xmlString: string): {
  name?: string;
  coordinates: [number, number, number][];
}

/**
 * Build a valid GPX 1.1 XML document from a name and coordinates.
 *
 * Produces: <?xml ...> <gpx ...> <trk> <trkseg> <trkpt>... </trkseg> </trk> </gpx>
 */
function buildGpx(
  name: string,
  coordinates: [number, number, number][]
): string
```

Uses `fast-xml-parser` for both parsing and building.

---

### elevation.ts

```typescript
/**
 * Build an elevation profile from route coordinates.
 *
 * Computes:
 *   - Total ascent (sum of positive elevation deltas)
 *   - Total descent (sum of negative elevation deltas)
 *   - Min and max elevation
 *   - Up to 100 evenly-spaced [distance, elevation] samples
 *
 * Uses Haversine distance between consecutive points for cumulative distance.
 */
function buildElevationProfile(
  coordinates: [lon: number, lat: number, elev: number][]
): ElevationProfile
```

**Sampling:** If the route has more than 100 points, samples are taken at evenly-spaced intervals along the cumulative distance array. This ensures the chart always has ≤100 data points regardless of route length.

---

## Adding to Shared Packages

When adding a new utility or type:

1. Add the export to the relevant file in `packages/types/src/` or `packages/utils/src/`
2. Export it from the package's `index.ts`
3. Run `pnpm --filter @moto/types build` or `pnpm --filter @moto/utils build`
4. Import in consuming packages with `@moto/types` or `@moto/utils`

TypeScript path aliases are configured in each app's `tsconfig.json` to resolve workspace packages without build steps in development.
