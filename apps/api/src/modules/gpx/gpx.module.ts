import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WaypointEntity } from '../../database/entities/waypoint.entity';
import { RouteEntity } from '../../database/entities/route.entity';
import { GpxAssetEntity } from '../../database/entities/gpx-asset.entity';
import { GpxController } from './gpx.controller';
import { GpxService } from './gpx.service';
import { TripsModule } from '../trips/trips.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WaypointEntity, RouteEntity, GpxAssetEntity]),
    TripsModule,
  ],
  controllers: [GpxController],
  providers: [GpxService],
  exports: [GpxService],
})
export class GpxModule {}
