# Map Interface

The map interface (`/map`) is the primary workspace in Moto. It is a single-page layout split into a left sidebar and a full-height map canvas, with an optional bottom panel for elevation data.

---

## Layout

```
┌──────────────────────────────────────────────────────────────┐
│ MOTO                                        [User Avatar ▾]  │
├──────────────┬───────────────────────────────────────────────┤
│              │                                               │
│  Trip Title  │                                               │
│  [ON][OFF]   │            MapLibre GL JS Canvas              │
│              │                                               │
│  Waypoints   │       (Map tiles: MapTiler Outdoor)           │
│  ─────────── │                                               │
│  S  Berlin   │   [S]                                        │
│  1  Vienna   │      ~~~~~~~~~ (orange route line)           │
│  E  Munich   │                                    [E]       │
│              │                                               │
│  ↑ 320m     │                           [+]                 │
│  ↓ 280m     │                           [-]                 │
│  125km 1h30m│                           [⊕]                │
│              │                                               │
│  [Import]    │                                               │
│  [Export]    │                                               │
├──────────────┴───────────────────────────────────────────────┤
│ ▲  Alps Loop  125km  1h30m  ↑320m  ↓280m          [toggle] │
│ ░░░░░░░░▓▓▓▓▓▓▓░░░░░░░░░░ (elevation chart)                │
└──────────────────────────────────────────────────────────────┘
```

---

## Sidebar

**Width:** 320px (w-80), fixed, left-aligned.
**Scroll:** The main content area scrolls independently (route stats + GPX controls can overflow).

### Header Row
- **Logo:** "MOTO" wordmark (top-left)
- **UserButton:** Clerk avatar button (top-right) — opens account management dropdown

### Trip Title (`TripHeader`)

An inline-editable title field. Click to activate the input, blur or Enter to save.

Below the title: **Routing Mode** toggle with two options:
- `ON ROAD` — Uses Valhalla motorcycle costing (avoids highways, no tolls)
- `OFF ROAD` — Uses mountain bicycle costing (avoids paved roads, prefers trails)

Active mode has a highlighted button style. Switching mode does not automatically recompute — user must click "Compute Route" again.

### Waypoint List (`WaypointList`)

Displays up to N waypoints as draggable list items. Each item shows:
- **Drag handle** (left) — grab to reorder
- **Position label** — "S" (start), "E" (end), or a number for intermediates
- **Label** — User-provided label or auto-generated from coordinates
- **Remove button** (×) — Removes waypoint and re-sequences list

**Compute Route button** — appears below the list when ≥2 waypoints exist. Shows a spinner while computing.

**Empty state:** "Click on map to add waypoints" hint text when list is empty.

### Route Stats (`RouteStats`)

Only visible when an active route exists. Displays four values in a 2×2 grid:
- Distance (km)
- Duration (h:m)
- Ascent ↑ (m)
- Descent ↓ (m)

### GPX Controls

Two buttons (always visible when a trip is loaded):
- **Import GPX** — Opens file picker, accepts `.gpx` files
- **Export GPX** — Downloads the active route as a `.gpx` file (disabled if no route)

A status line below the buttons shows transient messages: "Importing...", "Imported 20 waypoints", "Export ready", "Failed".

---

## Map Canvas (`MapView`)

### Tiles
MapTiler Outdoor v2 — designed for outdoor navigation with terrain shading, contour lines, trail markings, and road classification visual hierarchy. This style is intentionally different from standard car navigation maps — it surfaces information relevant to motorcycle riders (elevation changes, road surface quality hints, scenic designations).

### Default Viewport
Center: `[10, 47]` (Austria/Central Europe), Zoom: 6.
This default shows Central Europe at a scale where major route planning is comfortable.

### Controls
- **Navigation control** (top-right): +/- zoom buttons + compass reset
- **Attribution** (bottom-right): Map data attribution (MapTiler, OpenStreetMap)

### Interactions

| Action | Result |
|---|---|
| Click empty map | Add waypoint at clicked coordinates |
| Click + drag | Pan map |
| Scroll / pinch | Zoom |
| Double-click marker | Remove waypoint |
| Route computed | Map auto-fits to route bounding box (50px padding) |

---

## Waypoint Markers

Custom HTML markers (not MapLibre symbol layers) for maximum style control.

| Marker | Colour | Label | Condition |
|---|---|---|---|
| Start | Green | S | First waypoint |
| End | Red | E | Last waypoint (when ≥2) |
| Intermediate | Orange | 1, 2, 3... | All others |

Markers are circular with a white border. Size: ~28px diameter.

---

## Route Line (`RouteLayer`)

The computed route is rendered as a GeoJSON line layer:
- **Color:** `#f97316` (Tailwind orange-500) — consistent with the app's primary color
- **Width:** 4px
- **Opacity:** 0.9

When the route updates, the map automatically fits to the route's bounding box.

---

## Elevation Panel (`ElevationPanel`)

**Position:** Fixed to bottom of the page, overlapping the map.
**Default state:** Collapsed (shows only stats bar).
**Expanded state:** Shows Recharts AreaChart with full elevation profile.

### Stats Bar (always visible when route exists)
Compact single row: Route name | Distance | Duration | ↑ Ascent | ↓ Descent | [Toggle button]

### Elevation Chart (expanded)
- **X-axis:** Distance from start (km)
- **Y-axis:** Elevation (m above sea level)
- **Fill:** Orange gradient (`#f97316` → transparent)
- **Tooltip:** Shows distance + elevation on hover
- **Responsive:** Fills full width of the panel

The chart data comes from `ElevationProfile.samples` (max 100 points). The X-axis is computed from cumulative Haversine distance; Y-axis is elevation from Valhalla's DEM data.

---

## Visual Design Principles

- **Dark theme throughout** — Long-duration trip planning is often done in dim environments (evening, indoor). Dark backgrounds reduce eye strain.
- **Orange as primary action color** (`#f97316`) — Used for route line, waypoint markers, primary buttons, elevation chart fill, and the logo. Creates visual consistency between map and UI elements.
- **Minimal chrome on the map** — The map canvas has no overlapping UI panels by default. Sidebar is opaque; elevation panel is optional overlay.
- **Progressive disclosure** — Stats only appear when a route is computed. GPX controls only appear when a trip exists. Elevation chart requires a user toggle.
