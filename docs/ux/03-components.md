# Component Reference

All frontend components live under `apps/web/src/components/`. This document covers each component's responsibilities, props, and behaviour.

---

## Map Components

### MapShell

**File:** `components/map/map-shell.tsx`

Root layout component for the `/map` page. Composes the full interface: sidebar + map + elevation panel.

**Renders:**
- `TripSidebar` (left, fixed 320px)
- `MapView` (fills remaining space, relative container)
- `ElevationPanel` (absolute, bottom-0, full width)

No props. Reads all state from Zustand stores.

---

### MapView

**File:** `components/map/map-view.tsx`

Initializes and mounts the MapLibre GL JS map. Stores the map instance in `useMapStore`.

**Initialization:**
```typescript
new maplibregl.Map({
  container: mapRef.current,
  style: process.env.NEXT_PUBLIC_MAPLIBRE_STYLE,
  center: [10, 47],
  zoom: 6,
})
```

**Lifecycle:** Map is initialized on mount, destroyed on unmount (cleanup). The map instance is stored in `useMapStore.setMap()` so other components can access it.

**Renders (as children via map events):**
- `WaypointMarkers`
- `RouteLayer`
- `ClickToAddWaypoint`

---

### WaypointMarkers

**File:** `components/map/waypoint-markers.tsx`

Manages `maplibregl.Marker` instances for the current waypoint list.

**Behaviour:**
- Subscribes to `useWaypointStore.waypoints`
- On change: removes stale markers, adds new markers
- Marker HTML: Custom circular element with position label
- Double-click: calls `removeWaypoint(id)` on the store

**Marker colours:**
```typescript
position === 0           → green  (#22c55e)
position === last        → red    (#ef4444)
otherwise                → orange (#f97316)
```

Labels: "S", "E", or position number (1-indexed for intermediates).

---

### RouteLayer

**File:** `components/map/route-layer.tsx`

Renders the active route as a MapLibre GeoJSON source + line layer.

**Behaviour:**
- Subscribes to `useRouteStore.activeRoute`
- On route set: adds/updates GeoJSON source with route geometry, fits map to bbox
- On route cleared: sets empty GeoJSON source (removes line)
- Source/layer are created on first render; subsequent updates call `source.setData()`

**Layer spec:**
```typescript
{
  id: "moto-route-line",
  type: "line",
  source: "moto-route",
  paint: {
    "line-color": "#f97316",
    "line-width": 4,
    "line-opacity": 0.9,
  }
}
```

---

### ClickToAddWaypoint

**File:** `components/map/click-to-add-waypoint.tsx`

Registers a click handler on the map canvas.

**Behaviour:**
- `map.on('click', (e) => addWaypoint([e.lngLat.lng, e.lngLat.lat]))`
- Returns nothing — purely imperative side effect
- Handler is removed on component unmount

---

## Sidebar Components

### TripSidebar

**File:** `components/sidebar/trip-sidebar.tsx`

The left panel container (320px wide, full height, dark background, scrollable content).

**Structure:**
```
header (logo + UserButton)
  └── fixed, not scrollable
main (scrollable)
  ├── TripHeader
  ├── WaypointList
  ├── RouteStats (conditional)
  └── GpxControls (conditional)
```

---

### TripHeader

**File:** `components/sidebar/trip-header.tsx`

Displays and allows editing of the current trip title, and controls routing mode.

**Title editing:**
- Default: displays title as text
- Click: switches to `<input>` element
- Blur / Enter: calls `PATCH /api/trips/:id` with new title, updates store

**Routing mode toggle:**
- Two buttons: ON ROAD / OFF ROAD
- Active button: highlighted (white text, solid background)
- Inactive: muted style
- On click: calls `PATCH /api/trips/:id` with new `routingMode`, updates store

**New Trip button:**
- Shown when `currentTrip === null`
- Calls `POST /api/trips` with default values, sets as current trip

---

### WaypointList

**File:** `components/sidebar/waypoint-list.tsx`

The interactive waypoint management list. This is the most complex component in the sidebar.

**Drag-and-drop:**
- Uses `@dnd-kit/core` (`DndContext`, `SortableContext`)
- Each item is a `useSortable` element
- On drag end: calls `reorderWaypoints(newOrder)` on store + `PATCH .../waypoints/reorder` on API

**Item rendering:**
```
[drag handle] [position badge] [label] [× button]
```

**Compute Route button:**
- Visible when `waypoints.length >= 2`
- On click:
  1. If no current trip: `POST /api/trips` to create one
  2. For each waypoint in store: `POST /api/trips/:id/waypoints`
  3. `POST /api/trips/:id/compute-route`
  4. On success: `setRoute(result)` in route store
- Loading state: button disabled, spinner shown
- Error state: error message below button

**Empty state:**
```
Click on the map to add waypoints
```

---

### RouteStats

**File:** `components/sidebar/route-stats.tsx`

Displays computed route statistics. Visible only when `useRouteStore.activeRoute` is non-null.

| Stat | Source | Format |
|---|---|---|
| Distance | `route.distanceMeters` | `metersToKm()` → "125.4 km" |
| Duration | `route.estimatedDurationSeconds` | `secondsToHms()` → "1h 30m" |
| Ascent | `route.elevationProfile.totalAscentMeters` | "↑ 320 m" |
| Descent | `route.elevationProfile.totalDescentMeters` | "↓ 280 m" |

---

### GpxControls

**File:** `components/sidebar/gpx-controls.tsx`

GPX import and export buttons. Visible only when `currentTrip !== null`.

**Import button:**
- Renders a hidden `<input type="file" accept=".gpx">`
- Button click triggers input click
- On file selected: reads as text, calls `gpxAPI.importGpx()`
- Updates waypoint store with new waypoints
- Status messages: "Importing...", "Imported N waypoints from X coordinates", "Import failed"

**Export button:**
- Calls `gpxAPI.exportGpx(token, tripId)` → raw XML string
- Creates `<a download="name.gpx">` blob URL, clicks it programmatically
- Status: "Exported"
- Disabled when `currentTrip.activeRouteId === null`

---

## Elevation Components

### ElevationPanel

**File:** `components/elevation/elevation-panel.tsx`

Bottom overlay panel. Visible when `activeRoute !== null`.

**Collapsed state (default):**
```
▲  Alps Loop   125.4 km   1h 30m   ↑320m   ↓280m   [▲ toggle]
```

**Expanded state:**
```
[compact stats bar]
[ElevationChart — full width, ~180px height]
```

Toggle button: `▲` / `▼` icon, positioned right.

---

### ElevationChart

**File:** `components/elevation/elevation-chart.tsx`

Recharts `<AreaChart>` with the elevation profile.

**Data source:** `route.elevationProfile.samples` — array of `[distanceMeters, elevationMeters]`

**X-axis:** Distance in km (`metersToKm(d)`)
**Y-axis:** Elevation in meters

**Visual:**
- Area fill: orange gradient (from `#f97316` opaque to transparent)
- Stroke: `#f97316`
- Responsive: fills container width

**Tooltip:**
```
Distance: 45.3 km
Elevation: 820 m
```

---

## UI Components

### Button (`components/ui/button.tsx`)

```typescript
<Button variant="primary" | "secondary" | "ghost" size="sm" | "md" | "lg" disabled loading>
```

### Badge (`components/ui/badge.tsx`)

```typescript
<Badge variant="default" | "success" | "warning" | "error">
  ON_ROAD
</Badge>
```

Used for TripStatus and RoutingMode labels in the trip library.

### Spinner (`components/ui/spinner.tsx`)

```typescript
<Spinner size="sm" | "md" | "lg" />
```

Inline loading indicator. Used in "Compute Route" button during computation.
