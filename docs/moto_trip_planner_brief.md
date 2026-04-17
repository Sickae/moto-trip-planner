# Moto — Motorcycle Trip Planner
### Product Brief

> A web application for planning on-road and off-road motorcycle adventures. Combines intelligent routing, terrain awareness, and trip management tailored to motorcyclists — not car drivers.

**Type:** Web application  
**Focus areas:** Mapping & routing · On-road + off-road · Trip management · Community

---

## Overview

Most navigation tools are built for car drivers. Moto is built for riders. It accounts for the things that matter on a motorcycle: twisty roads over fast ones, ground clearance on trails, fuel range in remote areas, and weather that can change a ride from enjoyable to dangerous in minutes.

The app supports both road and off-road (dual-sport / adventure) riding, with routing and terrain data tailored to each.

---

## Core Features

### 1. Route Planning & Mapping

The heart of the app. Routing must be moto-aware — preferring scenic and twisty roads, avoiding motorways, and supporting unpaved terrain.

| Feature | Description |
|---|---|
| Moto-optimised routing | Prefer curves, elevation, and scenic roads over the fastest route. Avoid tolls, motorways, and low bridges. |
| Off-road / dual-sport mode | Route via gravel tracks, fire roads, and forest trails. Toggle between surfaced and unsurfaced routing. |
| Terrain & surface overlay | Visualise road surface types — tarmac, gravel, mud, sand, rock — with colour coding on the map. |
| Waypoints & stopovers | Add multiple waypoints, drag to reorder, snap to road or trail, with estimated ride times per segment. |

---

### 2. Terrain Intelligence

Information a motorcyclist needs that a car navigator ignores entirely.

| Feature | Description |
|---|---|
| Elevation profile | Interactive elevation chart with gradient percentages, steep section warnings, and summit markers. |
| Trail difficulty rating | Off-road segments rated by technical difficulty (easy / moderate / hard / extreme) and required ground clearance. |
| Seasonal passability | Flag roads and trails that are closed or impassable seasonally — snow, mud season, forest closures. |
| Surface condition layer | Live and historical surface condition data — loose gravel, wash-outs, road works — sourced from community reports. |

---

### 3. Practical Ride Planning

Logistics tools built around a motorcycle's specific constraints.

| Feature | Description |
|---|---|
| Fuel range calculator | Enter tank size and mpg. App flags segments exceeding range and shows fuel stops along the route. |
| Weather integration | Hour-by-hour weather along the route, with wind direction, rain probability, and temperature at altitude. |
| Points of interest | Moto-relevant POIs: petrol stations, mechanics, tyre shops, viewpoints, camping, and biker-friendly cafes. |
| Accommodation planner | Multi-day trip builder with overnight stop suggestions — campgrounds, hostels, and moto-friendly hotels. |

---

### 4. Bike Profile & Gear

Routes are filtered and rated based on the specific motorcycle being ridden.

| Feature | Description |
|---|---|
| Bike profile | Save make, model, ground clearance, tank size, and tyre type. Routes adapt to the bike's capability. |
| Clearance warnings | Alert when a trail requires more ground clearance than the saved bike profile supports. |
| Packing checklist | Trip-specific gear checklists. Toggle items as packed. Separate on-road and off-road preset lists. |

---

### 5. Community & Sharing

Riders know the best roads. The app should make it easy to share and discover great routes.

| Feature | Description |
|---|---|
| Route library | Browse, search, and save community-submitted routes. Filter by type, difficulty, region, or bike type. |
| GPX import / export | Import existing GPX tracks from other platforms. Export finished routes for GPS devices and apps. |
| Ride reports | Post-ride notes, photos, and condition updates attached to a route for other riders to see. |
| Group ride tools | Share a planned trip with a riding group. Set meeting points and rally locations on the route. |

---

## Technical Stack (Recommended)

### Mapping
- **Library:** Mapbox GL JS or MapLibre
- **Data:** OpenStreetMap for off-road trails; tile overlays for terrain and surface data

### Routing Engine
- **On-road:** OSRM or Valhalla
- **Off-road:** BRouter or custom OSM queries for trail routing

### Frontend
- React + TypeScript
- Fully responsive — desktop for planning, mobile for on-the-go reference

### Backend & Data
- Node.js API
- PostgreSQL + PostGIS for spatial data
- OpenWeatherMap or Yr.no for weather integration

---

## MVP Recommendation

If building lean, focus on three things first:

1. **Moto-optimised on-road routing** — the core differentiator from Google Maps
2. **Elevation profile** — immediately useful and low complexity
3. **GPX import / export** — connects with existing GPS devices and platforms

This gives a genuinely useful tool from day one. Off-road routing, terrain overlays, and community features can be layered in subsequent releases.

---

## Roadmap (Suggested Phases)

**Phase 1 — Foundation**
- Map view with Mapbox / MapLibre
- On-road moto routing (avoid motorways, prefer twisties)
- Waypoints and basic trip saving
- GPX import / export

**Phase 2 — Intelligence**
- Elevation profile chart
- Fuel range calculator with tank profile
- Weather overlay along route
- Moto-relevant POIs (fuel, mechanics, cafes)

**Phase 3 — Off-road**
- Surface type overlay
- Off-road routing via BRouter / OSM trails
- Trail difficulty ratings
- Ground clearance warnings by bike profile
- Seasonal passability flags

**Phase 4 — Community**
- Route library (browse and save)
- Ride reports and condition updates
- Group ride sharing
- Multi-day accommodation planner

---

*Brief version 1.0*
