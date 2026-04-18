import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { TripStatus, RoutingMode } from '@moto/types';
import { UserEntity } from './user.entity';
import { WaypointEntity } from './waypoint.entity';

@Entity('trips')
export class TripEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'bike_profile_id', type: 'uuid', nullable: true })
  bikeProfileId!: string | null;

  @Column({ type: 'varchar' })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', default: TripStatus.DRAFT })
  status!: TripStatus;

  @Column({ name: 'routing_mode', type: 'varchar', default: RoutingMode.ON_ROAD })
  routingMode!: RoutingMode;

  @Column({ name: 'is_public', type: 'boolean', default: false })
  isPublic!: boolean;

  @Column({ type: 'text', default: '' })
  tags!: string;

  @Column({ name: 'active_route_id', type: 'uuid', nullable: true })
  activeRouteId!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => UserEntity, { eager: false })
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @OneToMany(() => WaypointEntity, (w) => w.trip, { cascade: false, eager: false })
  waypoints?: WaypointEntity[];

  /** Helper to get tags as a string array */
  getTagsArray(): string[] {
    if (!this.tags || this.tags === '') return [];
    return this.tags.split(',').filter((t) => t.length > 0);
  }

  /** Helper to set tags from a string array */
  setTagsArray(tags: string[]): void {
    this.tags = tags.join(',');
  }
}
