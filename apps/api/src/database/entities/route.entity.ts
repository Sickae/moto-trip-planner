import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import type {
  GeoLineStringWithElevation,
  BoundingBox,
  ElevationProfile,
  RouteSegment,
  RouteWarning,
} from '@moto/types';
import { RoutingMode } from '@moto/types';
import { TripEntity } from './trip.entity';

@Entity('routes')
export class RouteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'trip_id', type: 'uuid' })
  tripId!: string;

  @Column({ name: 'routing_mode', type: 'varchar' })
  routingMode!: RoutingMode;

  @Column({ name: 'distance_meters', type: 'float' })
  distanceMeters!: number;

  @Column({ name: 'estimated_duration_seconds', type: 'int' })
  estimatedDurationSeconds!: number;

  @Column({ type: 'jsonb' })
  geometry!: GeoLineStringWithElevation;

  @Column({ type: 'jsonb' })
  bbox!: BoundingBox;

  @Column({ name: 'elevation_profile', type: 'jsonb', nullable: true })
  elevationProfile!: ElevationProfile | null;

  @Column({ type: 'jsonb', nullable: true })
  segments!: RouteSegment[] | null;

  @Column({ type: 'jsonb', nullable: true })
  warnings!: RouteWarning[] | null;

  @Column({ name: 'computed_at', type: 'timestamp' })
  computedAt!: Date;

  @ManyToOne(() => TripEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'trip_id' })
  trip?: TripEntity;
}
