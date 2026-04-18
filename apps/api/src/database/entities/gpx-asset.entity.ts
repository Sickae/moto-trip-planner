import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import type { BoundingBox } from '@moto/types';

@Entity('gpx_assets')
export class GpxAssetEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'trip_id', type: 'uuid', nullable: true })
  tripId!: string | null;

  @Column({ name: 'original_filename', type: 'varchar' })
  originalFilename!: string;

  @Column({ name: 'parsed_bbox', type: 'jsonb', nullable: true })
  parsedBbox!: BoundingBox | null;

  @Column({ name: 'coordinate_count', type: 'int' })
  coordinateCount!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
