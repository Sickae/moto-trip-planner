import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { parseGpx, buildGpx, bboxFromCoords } from '@moto/utils';
import { WaypointEntity } from '../../database/entities/waypoint.entity';
import { RouteEntity } from '../../database/entities/route.entity';
import { GpxAssetEntity } from '../../database/entities/gpx-asset.entity';
import { TripsService } from '../trips/trips.service';
import type { ImportGpxDto } from './dto/import-gpx.dto';

/** Maximum number of waypoints to create from a GPX import */
const MAX_IMPORT_WAYPOINTS = 20;

@Injectable()
export class GpxService {
  private readonly logger = new Logger(GpxService.name);

  constructor(
    @InjectRepository(WaypointEntity)
    private readonly waypointRepo: Repository<WaypointEntity>,
    @InjectRepository(RouteEntity)
    private readonly routeRepo: Repository<RouteEntity>,
    @InjectRepository(GpxAssetEntity)
    private readonly gpxAssetRepo: Repository<GpxAssetEntity>,
    private readonly tripsService: TripsService,
  ) {}

  /**
   * Import a GPX file into a trip. Parses the GPX XML, samples the track
   * points down to a manageable number of waypoints (max 20), and replaces
   * the trip's existing waypoints.
   */
  async importGpx(
    tripId: string,
    externalId: string,
    dto: ImportGpxDto,
  ): Promise<{ waypointsCreated: number; coordinatesParsed: number }> {
    // Verify ownership
    const trip = await this.tripsService.findOne(tripId, externalId);

    let parsed: { name?: string; coordinates: [number, number, number][] };
    try {
      parsed = parseGpx(dto.gpxContent);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown parse error';
      throw new BadRequestException(`Failed to parse GPX: ${message}`);
    }

    if (parsed.coordinates.length === 0) {
      throw new BadRequestException('GPX file contains no track points');
    }

    this.logger.log(
      `Parsed GPX with ${parsed.coordinates.length} points for trip ${tripId}`,
    );

    // Remove existing waypoints for this trip
    const existingWaypoints = trip.waypoints ?? [];
    if (existingWaypoints.length > 0) {
      await this.waypointRepo.remove(existingWaypoints);
    }

    // Sample coordinates to produce at most MAX_IMPORT_WAYPOINTS
    const sampled = this.sampleCoordinates(parsed.coordinates, MAX_IMPORT_WAYPOINTS);

    // Create waypoint entities
    const waypoints: WaypointEntity[] = sampled.map((coord, index) => {
      return this.waypointRepo.create({
        tripId: trip.id,
        position: index,
        longitude: coord[0],
        latitude: coord[1],
        label: index === 0 ? 'Start' : index === sampled.length - 1 ? 'End' : null,
        isSnapToRoad: true,
      });
    });

    await this.waypointRepo.save(waypoints);

    // Save GPX asset record
    const bbox = bboxFromCoords(
      parsed.coordinates.map((c) => [c[0], c[1]] as [number, number]),
    );

    const asset = this.gpxAssetRepo.create({
      tripId: trip.id,
      originalFilename: dto.filename ?? 'import.gpx',
      parsedBbox: bbox,
      coordinateCount: parsed.coordinates.length,
    });
    await this.gpxAssetRepo.save(asset);

    return {
      waypointsCreated: waypoints.length,
      coordinatesParsed: parsed.coordinates.length,
    };
  }

  /**
   * Export the trip's active route as a GPX XML string.
   */
  async exportGpx(
    tripId: string,
    externalId: string,
  ): Promise<{ gpxContent: string; filename: string }> {
    const trip = await this.tripsService.findOne(tripId, externalId);

    if (!trip.activeRouteId) {
      throw new BadRequestException(
        'No computed route exists for this trip. Compute a route first.',
      );
    }

    const route = await this.routeRepo.findOne({
      where: { id: trip.activeRouteId },
    });

    if (!route) {
      throw new NotFoundException('Active route not found');
    }

    const gpxContent = buildGpx(trip.title, route.geometry.coordinates);

    // Sanitize filename: remove characters unsafe for filenames
    const safeTitle = trip.title
      .replace(/[^a-zA-Z0-9_\- ]/g, '')
      .replace(/\s+/g, '_')
      .toLowerCase();
    const filename = `${safeTitle || 'trip'}.gpx`;

    return { gpxContent, filename };
  }

  /**
   * Evenly sample N points from an array of coordinates, always including
   * the first and last points.
   */
  private sampleCoordinates(
    coordinates: [number, number, number][],
    maxPoints: number,
  ): [number, number, number][] {
    if (coordinates.length <= maxPoints) {
      return coordinates;
    }

    const result: [number, number, number][] = [];
    const step = (coordinates.length - 1) / (maxPoints - 1);

    for (let i = 0; i < maxPoints; i++) {
      const index = Math.round(i * step);
      result.push(coordinates[index]!);
    }

    return result;
  }
}
