# API Reference

**Base URL:** `http://localhost:3001` (development)
**OpenAPI Docs:** `http://localhost:3001/api/docs` (Swagger UI)
**Auth:** All endpoints require `Authorization: Bearer <clerk-jwt>` unless noted.

---

## Authentication Notes

### Production
Pass a Clerk JWT in the `Authorization` header:
```
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Development Bypass
When `NODE_ENV=development`, use test headers instead:
```
x-user-id: local-dev-user-1
x-user-email: dev@example.com
```

---

## Health

### GET /api/health

Returns API readiness. No auth required.

**Response 200**
```json
{
  "status": "ok",
  "timestamp": "2026-04-19T12:00:00.000Z"
}
```

---

## Trips

### POST /api/trips

Create a new trip.

**Request Body**
```json
{
  "title": "Alps Loop",
  "description": "Three-day alpine tour",
  "routingMode": "on_road",
  "bikeProfileId": "uuid-optional",
  "tags": ["mountains", "scenic"]
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| title | string | Yes | 1–100 chars |
| description | string | No | |
| routingMode | `on_road` \| `off_road` \| `mixed` | Yes | |
| bikeProfileId | UUID | No | Phase 2 |
| tags | string[] | No | |

**Response 201**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "userId": "550e8400-...",
  "title": "Alps Loop",
  "description": "Three-day alpine tour",
  "status": "draft",
  "routingMode": "on_road",
  "isPublic": false,
  "tags": ["mountains", "scenic"],
  "activeRouteId": null,
  "waypoints": [],
  "createdAt": "2026-04-19T12:00:00.000Z",
  "updatedAt": "2026-04-19T12:00:00.000Z"
}
```

---

### GET /api/trips

List the authenticated user's trips, sorted by `updatedAt` descending.

**Response 200**
```json
[
  {
    "id": "550e8400-...",
    "title": "Alps Loop",
    "status": "draft",
    "routingMode": "on_road",
    "activeRouteId": null,
    "tags": ["mountains"],
    "updatedAt": "2026-04-19T12:00:00.000Z"
  }
]
```

---

### GET /api/trips/:id

Get a single trip with all waypoints. Returns 404 if the trip belongs to a different user.

**Response 200**
```json
{
  "id": "550e8400-...",
  "title": "Alps Loop",
  "status": "draft",
  "routingMode": "on_road",
  "waypoints": [
    {
      "id": "wp-uuid-1",
      "position": 0,
      "label": "Start",
      "location": {
        "type": "Point",
        "coordinates": [13.404954, 52.520008]
      }
    }
  ],
  "activeRouteId": "route-uuid",
  "createdAt": "...",
  "updatedAt": "..."
}
```

---

### PATCH /api/trips/:id

Update trip metadata. All fields optional.

**Request Body**
```json
{
  "title": "New Title",
  "routingMode": "off_road",
  "status": "planned",
  "tags": ["gravel"]
}
```

| Field | Type | Notes |
|---|---|---|
| title | string | |
| description | string | |
| routingMode | `on_road` \| `off_road` \| `mixed` | |
| status | `draft` \| `planned` \| `completed` \| `archived` | |
| bikeProfileId | UUID | Phase 2 |
| tags | string[] | |

**Response 200** — Updated trip object.

---

### DELETE /api/trips/:id

Delete a trip and cascade-delete all waypoints, routes, and GPX assets.

**Response 204** — No content.

---

## Waypoints

### POST /api/trips/:id/waypoints

Add a waypoint at the end of the trip's waypoint list.

**Request Body**
```json
{
  "longitude": 13.404954,
  "latitude": 52.520008,
  "label": "Berlin",
  "notes": "Start point",
  "isSnapToRoad": true
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| longitude | number | Yes | -180 to 180 |
| latitude | number | Yes | -90 to 90 |
| label | string | No | Display name |
| notes | string | No | |
| isSnapToRoad | boolean | No | Default: `true` |

**Response 201** — Created waypoint with position assigned.

---

### DELETE /api/trips/:id/waypoints

Clear all waypoints from a trip.

**Response 204** — No content.

---

### DELETE /api/trips/:id/waypoints/:waypointId

Remove a single waypoint. Remaining waypoints are re-sequenced (positions updated).

**Response 204** — No content.

---

### PATCH /api/trips/:id/waypoints/reorder

Reorder the entire waypoint list by providing all waypoint IDs in the desired order.

**Request Body**
```json
{
  "orderedIds": [
    "wp-uuid-3",
    "wp-uuid-1",
    "wp-uuid-2"
  ]
}
```

All existing waypoint IDs must be included. Missing IDs cause a 400 error.

**Response 200** — Array of waypoints in new order with updated positions.

---

## Route Computation

### POST /api/trips/:id/compute-route

Compute a motorcycle-optimized route from the trip's current waypoints. Requires at least 2 waypoints.

The routing engine is selected based on `trip.routingMode`:
- `on_road` → Valhalla with `motorcycle` costing (avoids highways/tolls)
- `off_road` → Valhalla with mountain bicycle costing (avoids paved roads)
- `mixed` → defaults to `on_road` costing currently

**Response 201**
```json
{
  "id": "route-uuid",
  "tripId": "trip-uuid",
  "routingMode": "on_road",
  "distanceMeters": 125430,
  "estimatedDurationSeconds": 5400,
  "geometry": {
    "type": "LineString",
    "coordinates": [
      [13.404954, 52.520008, 34.0],
      [13.410000, 52.525000, 38.5]
    ]
  },
  "bbox": {
    "minLon": 13.4,
    "minLat": 52.5,
    "maxLon": 13.42,
    "maxLat": 52.53
  },
  "elevationProfile": {
    "totalAscentMeters": 320,
    "totalDescentMeters": 280,
    "maxElevationMeters": 850,
    "minElevationMeters": 34,
    "samples": [
      [0, 34.0],
      [1250, 38.5]
    ]
  },
  "segments": [],
  "warnings": [],
  "computedAt": "2026-04-19T12:00:00.000Z"
}
```

**Error responses:**
- `400` — Fewer than 2 waypoints
- `502` — Routing engine unavailable

---

## Routes

### GET /api/routes/:id

Retrieve a previously computed route by its ID.

**Response 200** — Route object (same schema as compute-route response).

---

## GPX

### POST /api/trips/:id/gpx/import

Import a GPX file into a trip. Replaces all existing waypoints. Coordinates are sampled down to at most 20 waypoints.

**Request Body**
```json
{
  "gpxContent": "<?xml version=\"1.0\"...><gpx>...</gpx>",
  "filename": "my-route.gpx"
}
```

| Field | Type | Required |
|---|---|---|
| gpxContent | string (GPX XML) | Yes |
| filename | string | No |

**Response 200**
```json
{
  "waypointsCreated": 20,
  "coordinatesParsed": 1842
}
```

**Error responses:**
- `400` — Invalid GPX XML, no track data found

---

### GET /api/trips/:id/gpx/export

Export the trip's active route as a GPX file. Requires an active route (`activeRouteId` must be set).

**Response 200**
- Content-Type: `application/gpx+xml`
- Content-Disposition: `attachment; filename="alps_loop.gpx"`
- Body: GPX 1.1 XML

**Error responses:**
- `404` — Trip has no active route

---

## Common Response Schemas

### Trip Object
```typescript
{
  id: string;           // UUID
  userId: string;       // UUID
  title: string;
  description?: string;
  status: "draft" | "planned" | "completed" | "archived";
  routingMode: "on_road" | "off_road" | "mixed";
  bikeProfileId?: string;
  isPublic: boolean;
  tags: string[];
  activeRouteId?: string;
  waypoints: Waypoint[];
  createdAt: string;    // ISO 8601
  updatedAt: string;    // ISO 8601
}
```

### Waypoint Object
```typescript
{
  id: string;           // UUID
  tripId: string;
  position: number;     // 0-indexed
  label?: string;
  notes?: string;
  isSnapToRoad: boolean;
  location: {
    type: "Point";
    coordinates: [longitude: number, latitude: number];
  };
}
```

### Route Object
```typescript
{
  id: string;
  tripId: string;
  routingMode: "on_road" | "off_road" | "mixed";
  distanceMeters: number;
  estimatedDurationSeconds: number;
  geometry: {
    type: "LineString";
    coordinates: [number, number, number][];  // [lon, lat, elevation]
  };
  bbox: {
    minLon: number; minLat: number;
    maxLon: number; maxLat: number;
  };
  elevationProfile: {
    totalAscentMeters: number;
    totalDescentMeters: number;
    maxElevationMeters: number;
    minElevationMeters: number;
    samples: [distanceM: number, elevationM: number][];
  };
  segments: RouteSegment[];
  warnings: RouteWarning[];
  computedAt: string;   // ISO 8601
}
```

### Error Object
```typescript
{
  statusCode: number;
  message: string | string[];
  error: string;
}
```

---

## Rate Limiting

All endpoints are subject to a global rate limit of **10 requests per 60 seconds** per IP. Exceeding this returns HTTP 429.
