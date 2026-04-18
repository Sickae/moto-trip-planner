import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1745000000000 implements MigrationInterface {
  name = 'InitialSchema1745000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid DEFAULT gen_random_uuid() NOT NULL,
        "external_id" varchar NOT NULL,
        "email" varchar NOT NULL,
        "display_name" varchar NOT NULL,
        "avatar_url" varchar,
        "created_at" timestamp NOT NULL DEFAULT now(),
        "updated_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_external_id" UNIQUE ("external_id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )
    `);

    // 2. Trips table
    await queryRunner.query(`
      CREATE TABLE "trips" (
        "id" uuid DEFAULT gen_random_uuid() NOT NULL,
        "user_id" uuid NOT NULL,
        "bike_profile_id" uuid,
        "title" varchar NOT NULL,
        "description" text,
        "status" varchar NOT NULL DEFAULT 'draft',
        "routing_mode" varchar NOT NULL DEFAULT 'on_road',
        "is_public" boolean NOT NULL DEFAULT false,
        "tags" text NOT NULL DEFAULT '',
        "active_route_id" uuid,
        "created_at" timestamp NOT NULL DEFAULT now(),
        "updated_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_trips" PRIMARY KEY ("id"),
        CONSTRAINT "FK_trips_user" FOREIGN KEY ("user_id")
          REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // 3. Waypoints table
    await queryRunner.query(`
      CREATE TABLE "waypoints" (
        "id" uuid DEFAULT gen_random_uuid() NOT NULL,
        "trip_id" uuid NOT NULL,
        "position" int NOT NULL,
        "longitude" float NOT NULL,
        "latitude" float NOT NULL,
        "label" varchar,
        "notes" text,
        "is_snap_to_road" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_waypoints" PRIMARY KEY ("id"),
        CONSTRAINT "FK_waypoints_trip" FOREIGN KEY ("trip_id")
          REFERENCES "trips"("id") ON DELETE CASCADE
      )
    `);

    // 4. Routes table
    await queryRunner.query(`
      CREATE TABLE "routes" (
        "id" uuid DEFAULT gen_random_uuid() NOT NULL,
        "trip_id" uuid NOT NULL,
        "routing_mode" varchar NOT NULL,
        "distance_meters" float NOT NULL,
        "estimated_duration_seconds" int NOT NULL,
        "geometry" jsonb NOT NULL,
        "bbox" jsonb NOT NULL,
        "elevation_profile" jsonb,
        "segments" jsonb,
        "warnings" jsonb,
        "computed_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_routes" PRIMARY KEY ("id"),
        CONSTRAINT "FK_routes_trip" FOREIGN KEY ("trip_id")
          REFERENCES "trips"("id") ON DELETE CASCADE
      )
    `);

    // 5. GPX assets table
    await queryRunner.query(`
      CREATE TABLE "gpx_assets" (
        "id" uuid DEFAULT gen_random_uuid() NOT NULL,
        "trip_id" uuid,
        "original_filename" varchar NOT NULL,
        "parsed_bbox" jsonb,
        "coordinate_count" int NOT NULL,
        "created_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_gpx_assets" PRIMARY KEY ("id"),
        CONSTRAINT "FK_gpx_assets_trip" FOREIGN KEY ("trip_id")
          REFERENCES "trips"("id") ON DELETE SET NULL
      )
    `);

    // 6. Indexes
    await queryRunner.query(`CREATE INDEX "IDX_trips_user_id" ON "trips" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_waypoints_trip_id" ON "waypoints" ("trip_id")`);
    await queryRunner.query(
      `CREATE INDEX "IDX_waypoints_trip_position" ON "waypoints" ("trip_id", "position")`,
    );
    await queryRunner.query(`CREATE INDEX "IDX_routes_trip_id" ON "routes" ("trip_id")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "gpx_assets" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "routes" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "waypoints" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "trips" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users" CASCADE`);
  }
}
