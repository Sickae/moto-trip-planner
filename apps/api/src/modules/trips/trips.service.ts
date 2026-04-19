import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { buildElevationProfile } from '@moto/utils';
import { TripStatus } from '@moto/types';
import { TripEntity } from '../../database/entities/trip.entity';
import { WaypointEntity } from '../../database/entities/waypoint.entity';
import { RouteEntity } from '../../database/entities/route.entity';
import { TripsRepository } from './trips.repository';
import { UsersService } from '../users/users.service';
import { RoutingService } from '../routing/routing.service';
import type { CreateTripDto } from './dto/create-trip.dto';
import type { UpdateTripDto } from './dto/update-trip.dto';
import type { AddWaypointDto } from './dto/add-waypoint.dto';
import type { ReorderWaypointsDto } from './dto/reorder-waypoints.dto';

@Injectable()
export class TripsService {
  private readonly logger = new Logger(TripsService.name);

  constructor(
    private readonly tripsRepository: TripsRepository,
    @InjectRepository(WaypointEntity)
    private readonly waypointRepo: Repository<WaypointEntity>,
    @InjectRepository(RouteEntity)
    private readonly routeRepo: Repository<RouteEntity>,
    private readonly usersService: UsersService,
    private readonly routingService: RoutingService,
  ) {}

  /**
   * Create a new trip. Ensures the user record exists (auto-provisioned on first use).
   */
  async create(externalId: string, dto: CreateTripDto, email?: string): Promise<TripEntity> {
    const user = await this.usersService.findOrCreate(externalId, email);

    const trip = new TripEntity();
    trip.userId = user.id;
    trip.title = dto.title;
    trip.description = dto.description ?? null;
    trip.routingMode = dto.routingMode;
    trip.bikeProfileId = dto.bikeProfileId ?? null;
    trip.status = TripStatus.DRAFT;
    trip.setTagsArray(dto.tags ?? []);

    const saved = await this.tripsRepository.save(trip);
    saved.waypoints = [];
    return saved;
  }

  /**
   * List all trips for the authenticated user.
   */
  async findAll(externalId: string): Promise<TripEntity[]> {
    const user = await this.usersService.findByExternalId(externalId);
    if (!user) return [];

    return this.tripsRepository.findByUser(user.id);
  }

  /**
   * Get a single trip by ID, enforcing ownership.
   */
  async findOne(id: string, externalId: string): Promise<TripEntity> {
    const trip = await this.tripsRepository.findById(id);
    if (!trip) {
      throw new NotFoundException(`Trip ${id} not found`);
    }

    const user = await this.usersService.findByExternalId(externalId);
    if (!user || trip.userId !== user.id) {
      throw new NotFoundException(`Trip ${id} not found`);
    }

    return trip;
  }

  /**
   * Update a trip. Only the owner can update.
   */
  async update(id: string, externalId: string, dto: UpdateTripDto): Promise<TripEntity> {
    const trip = await this.findOne(id, externalId);

    if (dto.title !== undefined) trip.title = dto.title;
    if (dto.description !== undefined) trip.description = dto.description ?? null;
    if (dto.routingMode !== undefined) trip.routingMode = dto.routingMode;
    if (dto.bikeProfileId !== undefined) trip.bikeProfileId = dto.bikeProfileId ?? null;
    if (dto.status !== undefined) trip.status = dto.status;
    if (dto.tags !== undefined) trip.setTagsArray(dto.tags);

    return this.tripsRepository.save(trip);
  }

  /**
   * Delete a trip. Only the owner can delete. Cascades to waypoints and routes.
   */
  async remove(id: string, externalId: string): Promise<void> {
    // Verify ownership before deletion
    await this.findOne(id, externalId);
    await this.tripsRepository.delete(id);
  }

  /**
   * Remove all waypoints from a trip.
   */
  async clearWaypoints(tripId: string, externalId: string): Promise<void> {
    const trip = await this.findOne(tripId, externalId);
    if (trip.waypoints && trip.waypoints.length > 0) {
      await this.waypointRepo.remove(trip.waypoints);
    }
  }

  /**
   * Add a waypoint to a trip at the end of the sequence.
   */
  async addWaypoint(
    tripId: string,
    externalId: string,
    dto: AddWaypointDto,
  ): Promise<WaypointEntity> {
    const trip = await this.findOne(tripId, externalId);

    const existingWaypoints = trip.waypoints ?? [];
    const maxPosition = existingWaypoints.reduce(
      (max, wp) => Math.max(max, wp.position),
      -1,
    );

    const waypoint = this.waypointRepo.create({
      tripId: trip.id,
      position: maxPosition + 1,
      longitude: dto.longitude,
      latitude: dto.latitude,
      label: dto.label ?? null,
      notes: dto.notes ?? null,
      isSnapToRoad: dto.isSnapToRoad ?? true,
    });

    return this.waypointRepo.save(waypoint);
  }

  /**
   * Remove a waypoint and re-sequence the remaining positions.
   */
  async removeWaypoint(
    tripId: string,
    waypointId: string,
    externalId: string,
  ): Promise<void> {
    const trip = await this.findOne(tripId, externalId);
    const waypoints = trip.waypoints ?? [];

    const target = waypoints.find((wp) => wp.id === waypointId);
    if (!target) {
      throw new NotFoundException(`Waypoint ${waypointId} not found in trip ${tripId}`);
    }

    await this.waypointRepo.remove(target);

    // Re-sequence remaining waypoints
    const remaining = waypoints
      .filter((wp) => wp.id !== waypointId)
      .sort((a, b) => a.position - b.position);

    for (let i = 0; i < remaining.length; i++) {
      remaining[i]!.position = i;
    }

    if (remaining.length > 0) {
      await this.waypointRepo.save(remaining);
    }
  }

  /**
   * Reorder waypoints by providing the full ordered list of waypoint IDs.
   */
  async reorderWaypoints(
    tripId: string,
    externalId: string,
    dto: ReorderWaypointsDto,
  ): Promise<WaypointEntity[]> {
    const trip = await this.findOne(tripId, externalId);
    const waypoints = trip.waypoints ?? [];

    // Validate that all provided IDs belong to this trip
    const waypointMap = new Map(waypoints.map((wp) => [wp.id, wp]));

    if (dto.orderedIds.length !== waypoints.length) {
      throw new BadRequestException(
        `Expected ${waypoints.length} waypoint IDs, got ${dto.orderedIds.length}`,
      );
    }

    for (const id of dto.orderedIds) {
      if (!waypointMap.has(id)) {
        throw new BadRequestException(`Waypoint ${id} does not belong to trip ${tripId}`);
      }
    }

    // Update positions
    const updated: WaypointEntity[] = [];
    for (let i = 0; i < dto.orderedIds.length; i++) {
      const wp = waypointMap.get(dto.orderedIds[i]!)!;
      wp.position = i;
      updated.push(wp);
    }

    return this.waypointRepo.save(updated);
  }

  /**
   * Compute a route for the trip using its current waypoints.
   * Requires at least 2 waypoints. Saves the route entity and
   * updates the trip's activeRouteId.
   */
  async computeRoute(tripId: string, externalId: string): Promise<RouteEntity> {
    const trip = await this.findOne(tripId, externalId);
    const waypoints = (trip.waypoints ?? []).sort((a, b) => a.position - b.position);

    if (waypoints.length < 2) {
      throw new BadRequestException(
        'At least 2 waypoints are required to compute a route',
      );
    }

    this.logger.log(`Computing route for trip ${tripId} with ${waypoints.length} waypoints`);

    const routeResult = await this.routingService.computeRoute({
      waypoints: waypoints.map((wp) => ({
        longitude: wp.longitude,
        latitude: wp.latitude,
      })),
      mode: trip.routingMode,
    });

    // Build elevation profile from route geometry
    const elevationProfile = buildElevationProfile(routeResult.geometry.coordinates);

    const route = this.routeRepo.create({
      tripId: trip.id,
      routingMode: trip.routingMode,
      distanceMeters: routeResult.distanceMeters,
      estimatedDurationSeconds: Math.round(routeResult.estimatedDurationSeconds),
      geometry: routeResult.geometry,
      bbox: routeResult.bbox,
      elevationProfile,
      segments: [],
      warnings: [],
      computedAt: new Date(),
    });

    const savedRoute = await this.routeRepo.save(route);

    // Update trip's active route reference
    trip.activeRouteId = savedRoute.id;
    await this.tripsRepository.save(trip);

    return savedRoute;
  }
}
