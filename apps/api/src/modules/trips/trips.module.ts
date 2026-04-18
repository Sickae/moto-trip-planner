import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TripEntity } from '../../database/entities/trip.entity';
import { WaypointEntity } from '../../database/entities/waypoint.entity';
import { RouteEntity } from '../../database/entities/route.entity';
import { TripsController } from './trips.controller';
import { TripsService } from './trips.service';
import { TripsRepository } from './trips.repository';
import { RoutingModule } from '../routing/routing.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TripEntity, WaypointEntity, RouteEntity]),
    RoutingModule,
    UsersModule,
  ],
  controllers: [TripsController],
  providers: [TripsService, TripsRepository],
  exports: [TripsService],
})
export class TripsModule {}
