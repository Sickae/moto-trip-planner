# Frontend Architecture

**Framework:** Next.js 14 (App Router)
**Location:** `apps/web/src/`
**Port:** 3000

---

## Directory Structure

```
apps/web/src/
  app/                    # Next.js App Router pages
    layout.tsx            # Root layout — ClerkProvider, fonts, dark theme
    page.tsx              # Root redirect (/ → /map or /sign-in)
    sign-in/[[...sign-in]]/page.tsx
    sign-up/[[...sign-up]]/page.tsx
    map/page.tsx          # Main trip planning interface
    trips/page.tsx        # Trip library list
  components/
    map/                  # Map rendering components
    sidebar/              # Left panel UI
    elevation/            # Elevation chart panel
    ui/                   # Generic reusable components
  hooks/                  # Custom React hooks
  lib/                    # API clients and utilities
  store/                  # Zustand state stores
  middleware.ts           # Clerk auth middleware
```

---

## Routing (Next.js App Router)

| Route | Component | Auth | Description |
|---|---|---|---|
| `/` | `app/page.tsx` | Public | Server redirect — auth check, send to `/map` or `/sign-in` |
| `/sign-in` | Clerk component | Public | Clerk-hosted sign-in UI |
| `/sign-up` | Clerk component | Public | Clerk-hosted sign-up UI |
| `/map` | `MapShell` | Protected | Main trip planning interface |
| `/trips` | `TripsPage` | Protected | Trip library |

### Auth Middleware (`middleware.ts`)

Clerk middleware protects all routes except `/sign-in` and `/sign-up`. Uses `clerkMiddleware()` with a route matcher. Unauthenticated access to protected routes redirects to `/sign-in`.

### URL State

The map page reads a `tripId` query parameter:
```
/map?tripId=550e8400-e29b-41d4-a716-446655440000
```

When present, `useTrip(tripId)` loads the trip into the Zustand stores. This enables direct linking to a specific trip.

---

## Component Tree

```
MapPage (/map)
└── MapShell
    ├── TripSidebar (left panel, w-80)
    │   ├── Header
    │   │   ├── Logo "MOTO"
    │   │   └── UserButton (Clerk)
    │   ├── TripHeader
    │   │   ├── Editable title
    │   │   └── RoutingMode toggle (ON_ROAD / OFF_ROAD)
    │   ├── WaypointList
    │   │   ├── DragDropContext (@dnd-kit)
    │   │   ├── WaypointItem × N (drag handle, label, remove button)
    │   │   └── "Compute Route" button (≥2 waypoints)
    │   ├── RouteStats (when route exists)
    │   │   ├── Distance
    │   │   ├── Duration
    │   │   ├── Ascent (↑)
    │   │   └── Descent (↓)
    │   └── GpxControls
    │       ├── Import GPX (file picker)
    │       └── Export GPX (download)
    ├── MapView (fills remaining space)
    │   ├── MapLibre GL canvas
    │   ├── NavigationControl (top-right)
    │   ├── WaypointMarkers (custom HTML markers)
    │   ├── RouteLayer (GeoJSON line layer)
    │   └── ClickToAddWaypoint (click handler)
    └── ElevationPanel (bottom overlay, collapsible)
        ├── Stats bar (distance, duration, ascent, descent)
        └── ElevationChart (Recharts AreaChart)
```

---

## State Management

Four Zustand stores, each with a single responsibility.

### useMapStore (`store/map.store.ts`)

Holds the MapLibre map instance and current viewport.

```typescript
interface MapStore {
  map: maplibregl.Map | null;
  viewport: { center: [lon, lat]; zoom: number; bearing: number; pitch: number };
  setMap(map: Map): void;
  setViewport(v: Partial<Viewport>): void;
  flyTo(center: [lon, lat], zoom?: number): void;
}
```

The `map` instance is stored here so any component can call map methods without prop-drilling. Default viewport is Central Europe (`[10, 47]`, zoom 6).

### useTripStore (`store/trip.store.ts`)

```typescript
interface TripStore {
  trips: Trip[];
  currentTrip: Trip | null;
  isLoading: boolean;
  error: string | null;
  setCurrentTrip(trip: Trip | null): void;
  setTrips(trips: Trip[]): void;
  addTrip(trip: Trip): void;
  updateTrip(trip: Trip): void;
  removeTrip(id: string): void;
}
```

### useWaypointStore (`store/waypoint.store.ts`)

```typescript
interface WaypointStore {
  waypoints: Waypoint[];
  addWaypoint(coords: [lon, lat]): void;
  removeWaypoint(id: string): void;
  reorderWaypoints(orderedIds: string[]): void;
  setWaypoints(waypoints: Waypoint[]): void;
  clearWaypoints(): void;
}
```

`addWaypoint` generates a temporary `id` (`temp-wp-${counter}-${timestamp}`) for optimistic rendering before the server assigns a real UUID. `position` is auto-maintained on all mutations.

### useRouteStore (`store/route.store.ts`)

```typescript
interface RouteStore {
  activeRoute: Route | null;
  isComputing: boolean;
  error: string | null;
  setRoute(route: Route): void;
  setComputing(v: boolean): void;
  setError(e: string | null): void;
  clearRoute(): void;
}
```

---

## Custom Hooks

### useTrip (`hooks/use-trip.ts`)

Loads a trip by ID into the stores. Called from the map page with `tripId` from URL query params.

```typescript
useTrip(tripId: string | null)
```

**Flow:**
1. Calls `useAuth().getToken()` to get Clerk JWT
2. Fetches trip via `tripsAPI.getTrip(token, tripId)`
3. Sets `useTripStore.currentTrip`
4. Sets `useWaypointStore.waypoints` from trip waypoints
5. If `trip.activeRouteId` exists, fetches and sets the route
6. Handles loading/error states

### useComputeRoute (`hooks/use-compute-route.ts`)

Watches waypoint count and auto-triggers route computation after changes.

```typescript
useComputeRoute()
```

**Flow:**
- Subscribes to `useWaypointStore.waypoints.length`
- Debounces 800ms after changes
- If ≥2 waypoints AND `currentTrip` exists: calls `tripsAPI.computeRoute()`
- If <2 waypoints: calls `useRouteStore.clearRoute()`
- Sets `isComputing` on the route store during computation

---

## API Client

### apiRequest (`lib/api-client.ts`)

Base fetch wrapper. All API calls go through this.

```typescript
async function apiRequest<T>(
  url: string,
  options: RequestOptions & { token: string }
): Promise<T>
```

- Injects `Authorization: Bearer <token>` header
- Sets `Content-Type: application/json` for POST/PATCH
- Throws `ApiError` on non-2xx (includes parsed error message from response body)
- Returns `undefined` for 204 No Content

### tripsAPI (`lib/trips.api.ts`)

Typed wrappers for every trips/waypoints/routes endpoint. All methods require a `token` parameter (Clerk JWT).

```typescript
tripsAPI.createTrip(token, dto)        → Promise<Trip>
tripsAPI.getTrips(token)               → Promise<Trip[]>
tripsAPI.getTrip(token, id)            → Promise<Trip>
tripsAPI.updateTrip(token, id, dto)    → Promise<Trip>
tripsAPI.deleteTrip(token, id)         → Promise<void>
tripsAPI.clearWaypoints(token, tripId) → Promise<void>
tripsAPI.addWaypoint(token, tripId, dto)           → Promise<Waypoint>
tripsAPI.removeWaypoint(token, tripId, waypointId) → Promise<void>
tripsAPI.reorderWaypoints(token, tripId, ids)      → Promise<Waypoint[]>
tripsAPI.computeRoute(token, tripId)   → Promise<Route>
tripsAPI.getRoute(token, routeId)      → Promise<Route>
```

### gpxAPI (`lib/gpx.api.ts`)

```typescript
gpxAPI.importGpx(token, tripId, gpxContent)  → Promise<{ waypointsCreated, coordinatesParsed }>
gpxAPI.exportGpx(token, tripId)              → Promise<string>  // raw GPX XML
```

---

## Map Integration (MapLibre GL JS)

**Default style:** MapTiler Outdoor v2 (terrain-appropriate for motorcycle routing)
**Default viewport:** `[10, 47]` (Central Europe), zoom 6

### WaypointMarkers

Creates a `maplibregl.Marker` for each waypoint using a custom HTML element:
- Green circle: Start (S)
- Red circle: End (E)
- Orange circle with number: Intermediate waypoints

Markers are managed via a `useRef<Map<string, Marker>>()`. On waypoint list changes:
- Add markers for new waypoints
- Remove markers for deleted waypoints
- Double-click on marker → removes waypoint (calls `removeWaypoint`)

### RouteLayer

Uses MapLibre's GeoJSON source + line layer:
- Source ID: `"moto-route"`
- Layer ID: `"moto-route-line"`
- Color: `#f97316` (Tailwind orange-500)
- Width: 4px
- Opacity: 0.9

When a new route is set, calls `map.fitBounds(bbox)` with 50px padding to frame the route.

### ClickToAddWaypoint

Registers a `map.on('click', handler)` listener that calls `useWaypointStore.addWaypoint([e.lngLat.lng, e.lngLat.lat])`.

---

## Authentication (Clerk)

**Provider:** `ClerkProvider` wraps the root layout with dark theme and orange primary color (`#f97316`).

**Middleware:** `clerkMiddleware()` in `middleware.ts` protects all non-auth routes.

**Getting tokens in components:**
```typescript
const { getToken } = useAuth();
const token = await getToken();
// Pass token to all API calls
```

**User button:** `<UserButton />` from `@clerk/nextjs` renders the avatar + dropdown in the sidebar header.
