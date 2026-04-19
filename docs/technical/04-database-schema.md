# Database Schema

**Engine:** PostgreSQL 16 + PostGIS 3.4
**Connection string (dev):** `postgresql://moto:moto_dev@localhost:5433/moto_dev`
**ORM:** TypeORM (with migration runner)
**Migration file:** `apps/api/src/database/migrations/1745000000000-InitialSchema.ts`

---

## Entity Relationship Diagram

```
users
  │ id (PK)
  │ external_id (UQ)
  │ email (UQ)
  │
  └──< trips
         │ id (PK)
         │ user_id (FK → users.id)
         │ active_route_id (FK → routes.id, nullable)
         │
         ├──< waypoints
         │      id (PK)
         │      trip_id (FK → trips.id, CASCADE DELETE)
         │      position
         │
         ├──< routes
         │      id (PK)
         │      trip_id (FK → trips.id, CASCADE DELETE)
         │
         └──< gpx_assets
                id (PK)
                trip_id (FK → trips.id, SET NULL on delete, nullable)
```

---

## Tables

### `users`

Stores local user accounts. Linked to Clerk via `external_id`.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK, default uuid_generate_v4() | |
| external_id | VARCHAR | NOT NULL, UNIQUE | Clerk user sub claim |
| email | VARCHAR | UNIQUE, nullable | From Clerk JWT |
| display_name | VARCHAR | nullable | |
| avatar_url | TEXT | nullable | |
| created_at | TIMESTAMPTZ | NOT NULL, default now() | |
| updated_at | TIMESTAMPTZ | NOT NULL, default now() | |

**Indexes:** `users_external_id_key`, `users_email_key`

---

### `trips`

Represents a user's trip plan — waypoints, preferences, and routing mode.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| user_id | UUID | NOT NULL, FK → users.id | |
| bike_profile_id | UUID | nullable | Phase 2 — bike profile link |
| title | VARCHAR(100) | NOT NULL | |
| description | TEXT | nullable | |
| status | VARCHAR | NOT NULL | `draft`, `planned`, `completed`, `archived` |
| routing_mode | VARCHAR | NOT NULL | `on_road`, `off_road`, `mixed` |
| is_public | BOOLEAN | NOT NULL, default false | |
| tags | TEXT | nullable | Comma-separated string |
| active_route_id | UUID | nullable, FK → routes.id | Points to latest computed route |
| created_at | TIMESTAMPTZ | NOT NULL | |
| updated_at | TIMESTAMPTZ | NOT NULL | |

**Indexes:** `trips_user_id_idx`

**Notes on `tags`:** Stored as a comma-separated string in the DB column. The entity provides `getTagsArray()` and `setTagsArray()` helpers to convert to/from `string[]`. This avoids a separate junction table for MVP; migrate to array or join table if tag querying is needed.

---

### `waypoints`

Individual stops or via-points within a trip, stored in order.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| trip_id | UUID | NOT NULL, FK → trips.id (CASCADE DELETE) | |
| position | INTEGER | NOT NULL | 0-indexed ordering |
| longitude | DOUBLE PRECISION | NOT NULL | WGS84 |
| latitude | DOUBLE PRECISION | NOT NULL | WGS84 |
| label | VARCHAR | nullable | User-provided name |
| notes | TEXT | nullable | |
| is_snap_to_road | BOOLEAN | NOT NULL, default true | |

**Indexes:** `waypoints_trip_id_idx`, `waypoints_trip_id_position_idx`

**Ordering:** Always query with `ORDER BY position ASC`. The `position` field is re-sequenced (0, 1, 2, ...) after any add/remove/reorder operation.

---

### `routes`

Immutable computed route snapshots. Each `computeRoute` call creates a new row; old rows are not deleted unless the parent trip is deleted.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| trip_id | UUID | NOT NULL, FK → trips.id (CASCADE DELETE) | |
| routing_mode | VARCHAR | NOT NULL | `on_road`, `off_road`, `mixed` |
| distance_meters | INTEGER | NOT NULL | Total route distance |
| estimated_duration_seconds | INTEGER | NOT NULL | Estimated travel time |
| geometry | JSONB | NOT NULL | GeoJSON LineString with elevation |
| bbox | JSONB | NOT NULL | Bounding box {minLon, minLat, maxLon, maxLat} |
| elevation_profile | JSONB | nullable | See ElevationProfile type |
| segments | JSONB | nullable | Array of RouteSegment (Phase 3) |
| warnings | JSONB | nullable | Array of RouteWarning |
| computed_at | TIMESTAMPTZ | NOT NULL | |

**Indexes:** `routes_trip_id_idx`

**On geometry:** Currently stored as JSONB (GeoJSON). In Phase 3, this should migrate to a PostGIS `GEOMETRY(LineStringZ, 4326)` column for spatial query support.

**On immutability:** Routes are never updated after creation. The `active_route_id` in `trips` is updated to point to the new route instead.

---

### `gpx_assets`

Audit log of GPX file imports. Stores metadata only (file content is not persisted).

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| trip_id | UUID | nullable, FK → trips.id (SET NULL) | Nullable — asset stays after trip delete |
| original_filename | VARCHAR | nullable | User's uploaded filename |
| parsed_bbox | JSONB | nullable | Bounding box of imported coordinates |
| coordinate_count | INTEGER | nullable | Number of track points in original file |
| created_at | TIMESTAMPTZ | NOT NULL | |

---

## Migration Strategy

TypeORM migrations are used for all schema changes.

```bash
# Generate migration from entity changes
pnpm --filter api migration:generate src/database/migrations/AddBikeProfiles

# Run pending migrations
pnpm --filter api migration:run

# Revert last migration
pnpm --filter api migration:revert
```

**Naming convention:** `{timestamp}-{PascalCaseName}.ts`
TypeORM requires the timestamp prefix — do not rename migration files after generation.

### Current Migrations
| File | Description |
|---|---|
| `1745000000000-InitialSchema.ts` | Creates all Phase 1 tables, indexes, and foreign keys |

---

## Planned Schema Changes (Phase 2+)

| Phase | Change |
|---|---|
| 2 | Add `bike_profiles` table, link to `trips.bike_profile_id` |
| 2 | Add `pois` table with PostGIS `GEOMETRY(Point, 4326)` column |
| 3 | Migrate `routes.geometry` from JSONB to `GEOMETRY(LineStringZ, 4326)` |
| 3 | Add `surface_segments` table linked to routes |
| 4 | Add `ride_reports`, `community_routes`, `group_rides` tables |
