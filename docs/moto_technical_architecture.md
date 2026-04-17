# Moto — Technical Architecture Document

## 1. Context

Moto is a web-based motorcycle trip planning platform designed for both on-road and off-road navigation. 
Unlike traditional car navigation tools, it emphasizes:

- Scenic and twisty routes
- Terrain awareness (surface types, elevation, trail difficulty)
- Motorcycle-specific constraints (fuel range, ground clearance)
- Trip planning and community sharing

The system must support geospatial-heavy operations, flexible routing, and progressive feature expansion.

---

## 2. Architecture Overview

The system follows a **modular monolith architecture** for MVP, with clear boundaries for future service extraction.

### High-level components

- **Web Client (Frontend)**
- **Application Backend (API)**
- **Routing Engine Service**
- **Geospatial Data Pipeline**
- **External Integration Layer**
- **Database & Storage**

---

## 3. Technology Stack

### Frontend
- React + TypeScript + Next.js
- MapLibre GL JS (map rendering)
- Tailwind CSS (UI)
- Zustand (state management)
- Recharts (elevation charts)

### Backend
- Node.js + TypeScript
- NestJS (modular backend framework)
- REST API (GraphQL optional later)

### Data Layer
- PostgreSQL + PostGIS (geospatial database)
- Redis (caching, background jobs)
- S3-compatible storage (GPX files, media)

### Routing & Mapping
- Valhalla (on-road routing)
- BRouter or GraphHopper (off-road routing)
- OpenStreetMap (base data)
- DEM datasets (elevation data)

### External Services
- Weather API (OpenWeather / Tomorrow.io)
- Authentication (Auth0 / Clerk / Firebase Auth)

### Platform & DevOps
- Docker
- GitHub Actions (CI/CD)
- OpenTelemetry (observability)

---

## 4. System Components

### 4.1 Web Client
Responsibilities:
- Interactive map rendering
- Route planning and waypoint management
- Elevation profile visualization
- Trip creation and editing
- Bike profile management

### 4.2 Application Backend
Responsibilities:
- API endpoints for all client interactions
- Route orchestration (calls routing engines)
- Trip and user data persistence
- GPX import/export
- Aggregation of weather and POI data

### 4.3 Routing Service
Responsibilities:
- On-road route generation
- Off-road route generation
- Waypoint snapping
- Route alternatives
- Segment-level metadata (surface, elevation, warnings)

### 4.4 Geospatial Data Pipeline
Responsibilities:
- Import OpenStreetMap data
- Process terrain and surface types
- Compute elevation and difficulty metrics
- Generate optimized routing datasets

### 4.5 External Integration Layer
Responsibilities:
- Weather data enrichment
- POI data sources
- Third-party integrations (future)

---

## 5. Core Domain Model

Key entities:

- User
- BikeProfile
- Trip
- Route
- RouteSegment
- Waypoint
- POI
- SurfaceType
- TrailDifficulty
- WeatherSnapshot
- RideReport
- GPXAsset
- CommunityRoute

Design principle:
Separate **user intent (Trip)** from **computed result (Route)**.

---

## 6. Key Architectural Decisions

### Modular Monolith First
- Faster development and deployment
- Easier debugging
- Clear boundaries for future microservices

### Routing Abstraction Layer
- Hide routing engine specifics behind internal API
- Allows switching providers without breaking clients

### Asynchronous Geo Processing
- Heavy computations handled via background jobs
- Improves API responsiveness

### Data Quality Strategy
- Support uncertainty in map data
- Include timestamps, confidence levels, and user reports

---

## 7. Non-Functional Requirements

### Performance
- Route calculation: < 4 seconds
- Smooth map rendering under heavy overlays

### Scalability
- Stateless backend services
- Read replicas for database (future)
- CDN for tiles and assets

### Security
- OAuth/OIDC authentication
- Role-based access control
- Rate limiting

### Reliability
- Retry mechanisms for external APIs
- Graceful degradation

### Observability
- Distributed tracing (OpenTelemetry)
- Centralized logging
- Metrics for routing latency and failures

---

## 8. Delivery Phases

### Phase 1 — MVP
- Map + route planning
- Moto-optimized on-road routing
- Elevation profile
- GPX import/export
- Trip saving

### Phase 2 — Intelligence
- Fuel range calculator
- Weather integration
- POIs
- Bike profiles

### Phase 3 — Off-road
- Off-road routing
- Surface overlays
- Trail difficulty
- Clearance warnings

### Phase 4 — Community
- Route sharing
- Ride reports
- Media uploads
- Group rides

---

## 9. Deployment Strategy

- Containerized services (Docker)
- CI/CD via GitHub Actions
- Cloud deployment (AWS / GCP / Azure)
- Use managed PostgreSQL where possible
- Object storage for files and media

---

## 10. Summary

The architecture prioritizes:
- Strong geospatial capabilities
- Flexible routing logic
- Incremental delivery aligned with product roadmap
- Clear separation of concerns for future scalability

This design enables rapid MVP delivery while supporting long-term evolution into a full-featured motorcycle navigation and community platform.
