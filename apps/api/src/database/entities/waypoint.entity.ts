import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { TripEntity } from './trip.entity';

@Entity('waypoints')
export class WaypointEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'trip_id', type: 'uuid' })
  tripId!: string;

  @Column({ type: 'int' })
  position!: number;

  @Column({ type: 'float' })
  longitude!: number;

  @Column({ type: 'float' })
  latitude!: number;

  @Column({ type: 'varchar', nullable: true })
  label!: string | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ name: 'is_snap_to_road', type: 'boolean', default: true })
  isSnapToRoad!: boolean;

  @ManyToOne(() => TripEntity, (t) => t.waypoints, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'trip_id' })
  trip?: TripEntity;
}
