# User Flows

This document describes the primary user journeys through the Moto application as currently implemented (Phase 1 MVP).

---

## Flow 1: New User Onboarding

```
Landing page (/)
    │
    ├── Not signed in → /sign-in
    │       │
    │       ├── Sign in with Clerk (email/social)
    │       └── /sign-up (new account)
    │               │
    │               └── Redirect to /map (after Clerk auth)
    │
    └── Already signed in → /map (automatic redirect)
```

**User experience:**
- No manual account setup — Clerk handles all identity
- First API call auto-provisions a local user record (transparent to user)
- Lands directly on the map interface, ready to plan

---

## Flow 2: Create and Plan a Trip

```
/map (empty state)
    │
    │  User sees: empty map, empty sidebar, "Click on map to add waypoints"
    │
    ▼
Click on map to add waypoints
    │
    │  Marker appears at clicked location
    │  Waypoint added to list: "1" (numbered circle)
    │
▼ Click again (2nd waypoint)
    │
    │  Second marker appears
    │  "Compute Route" button becomes visible
    │
▼ Click "Compute Route"
    │
    ├── [First time] Creates trip via POST /api/trips
    ├── Sends all waypoints to backend
    ├── Calls POST /api/trips/:id/compute-route
    │
    │  Loading spinner on button
    │
    ▼
Route computed
    │
    ├── Orange line drawn on map
    ├── Map auto-fits to route bounds
    ├── Elevation panel slides up (bottom overlay)
    ├── Stats appear in sidebar: distance, duration, ascent, descent
    └── URL updates with ?tripId=...
```

**Key UX decisions:**
- Route computation is manual (button press), not automatic on every waypoint add — this avoids excessive API calls while the user is still placing waypoints
- Map auto-fits to show the full route — no manual zoom needed
- Elevation panel is collapsible so it doesn't obscure the map

---

## Flow 3: Edit Waypoints

### Add more waypoints

```
With active route
    │
    ▼ Click map again
    │  New waypoint appended to list
    │  "Compute Route" re-enabled (route is stale)
    │
    ▼ Click "Compute Route"
    │  New route replaces the old one
```

### Reorder waypoints

```
WaypointList
    │
    ▼ Drag handle → drag waypoint to new position
    │  List reorders visually
    │  PATCH /api/trips/:id/waypoints/reorder called
    │  Positions updated in DB
    │  Route is now stale → user must recompute
```

### Remove a waypoint

```
Waypoint item
    ├── Click remove (×) button in list → removes waypoint
    └── Double-click marker on map → removes waypoint

    After removal:
    ├── Marker disappears from map
    ├── List resequences (positions updated)
    └── If <2 waypoints: route cleared, elevation panel hides
```

---

## Flow 4: Change Routing Mode

```
TripHeader routing mode toggle
    │
    ▼ Click "OFF_ROAD" (currently shows "ON_ROAD")
    │
    ├── PATCH /api/trips/:id with routingMode: "off_road"
    └── Recompute route → different engine costing applied
        (avoids paved roads, prefers tracks/trails)
```

**Visual feedback:** The active mode button is highlighted. Route colour is the same regardless of mode (orange), but the path will differ.

---

## Flow 5: GPX Import

```
Sidebar → "Import GPX" button
    │
    ▼ File picker opens (accepts .gpx files)
    │
    ▼ User selects file
    │
    ├── File read as text in browser
    ├── POST /api/trips/:id/gpx/import
    │   {gpxContent: "<?xml...>", filename: "route.gpx"}
    │
    │  If trip doesn't exist yet: trip created first
    │
    ▼ Success
    │
    ├── Existing waypoints cleared
    ├── Up to 20 waypoints created from GPX track
    ├── Waypoint markers appear on map
    ├── Status message: "Imported X waypoints"
    └── User can now click "Compute Route"

    On error:
    └── Status message: "Import failed" (invalid GPX, no track data)
```

**Sampling behaviour:** A 500km route with 2000 track points is sampled to 20 evenly-spaced waypoints. Start and end are always preserved. This is a technical limitation of the current MVP (avoids large payloads) — future versions will handle full track fidelity.

---

## Flow 6: GPX Export

```
Sidebar → "Export GPX" button
    │
    │  Requires: active route exists on current trip
    │
    ▼ GET /api/trips/:id/gpx/export
    │
    ▼ Browser downloads file: "alps_loop.gpx"
    │
    └── GPX 1.1 XML containing the computed route geometry
        (trackpoints with lon, lat, elevation)

    If no route:
    └── Button disabled / error message
```

---

## Flow 7: Load a Saved Trip

```
/trips (trip library)
    │
    ▼ User sees list of their trips (title, status, date)
    │
    ▼ Click a trip
    │
    └── Navigate to /map?tripId=<uuid>
        │
        ├── Trip loaded from API
        ├── Waypoints populated in sidebar
        ├── Active route loaded (if exists) → drawn on map
        └── Map fits to route/waypoints bounds
```

---

## Error States

| Situation | User Sees |
|---|---|
| Compute Route with <2 waypoints | Button disabled |
| Routing engine unreachable | Error message in sidebar |
| API request fails (auth, network) | Error message below action |
| GPX has no track data | "Import failed" status |
| Export with no active route | Export button disabled |
| Loading trip with invalid ID | Error state on map page |

---

## Empty States

| Situation | UI |
|---|---|
| No waypoints | "Click on map to add waypoints" hint text |
| No trips in library | "No trips yet. Start planning on the map." |
| No active route | Elevation panel hidden, stats hidden |
