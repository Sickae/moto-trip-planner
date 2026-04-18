import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosError } from 'axios';
import { bboxFromCoords } from '@moto/utils';
import type { GeoLineStringWithElevation } from '@moto/types';
import {
  VALHALLA_MOTO_COSTING,
  MOTO_USE_HIGHWAYS,
  MOTO_USE_TOLLS,
  MOTO_USE_TRAILS,
} from '../routing.constants';
import type {
  RoutingRequest,
  RouteResult,
  RouteLeg,
  ValhallaRouteResponse,
  ValhallaGeoJsonShape,
} from '../routing.types';

@Injectable()
export class ValhallaAdapter {
  private readonly logger = new Logger(ValhallaAdapter.name);
  private readonly valhallaUrl: string;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.get<string>('VALHALLA_URL');
    if (!url) {
      throw new Error('VALHALLA_URL environment variable is required');
    }
    this.valhallaUrl = url;
  }

  /**
   * Compute a motorcycle-optimized route via Valhalla.
   *
   * Key differentiator: uses motorcycle-specific costing options that
   * strongly prefer scenic back roads over highways and avoid tolls.
   */
  async route(request: RoutingRequest): Promise<RouteResult> {
    const locations = request.waypoints.map((wp) => ({
      lon: wp.longitude,
      lat: wp.latitude,
    }));

    const payload = {
      locations,
      costing: VALHALLA_MOTO_COSTING,
      costing_options: {
        motorcycle: {
          use_highways: MOTO_USE_HIGHWAYS,
          use_tolls: MOTO_USE_TOLLS,
          use_trails: MOTO_USE_TRAILS,
        },
      },
      directions_options: {
        units: 'km',
      },
      shape_format: 'geojson',
    };

    this.logger.debug(
      `Routing ${locations.length} waypoints via Valhalla (costing=${VALHALLA_MOTO_COSTING})`,
    );

    let response: ValhallaRouteResponse;
    try {
      const httpResponse = await axios.post<ValhallaRouteResponse>(
        `${this.valhallaUrl}/route`,
        payload,
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 30_000,
        },
      );
      response = httpResponse.data;
    } catch (error) {
      if (error instanceof AxiosError) {
        this.logger.error(
          `Valhalla request failed: ${error.message}`,
          error.response?.data ? JSON.stringify(error.response.data) : undefined,
        );

        if (!error.response || error.response.status >= 500) {
          throw new ServiceUnavailableException(
            'Routing service is currently unavailable. Please try again later.',
          );
        }

        throw new ServiceUnavailableException(
          `Routing failed: ${error.response.statusText ?? 'Unknown error'}`,
        );
      }
      throw error;
    }

    // Combine geometries from all legs into a single LineString
    const allCoordinates: Array<[number, number, number]> = [];

    for (let i = 0; i < response.trip.legs.length; i++) {
      const leg = response.trip.legs[i]!;
      // Valhalla with shape_format=geojson returns shape as a GeoJSON LineString
      const shape = leg.shape as unknown as ValhallaGeoJsonShape;

      for (let j = 0; j < shape.coordinates.length; j++) {
        // Skip the first point of subsequent legs to avoid duplicates at junctions
        if (i > 0 && j === 0) continue;

        const coord = shape.coordinates[j]!;
        const lon = coord[0];
        const lat = coord[1];
        // Elevation may or may not be present from Valhalla
        const ele = coord.length > 2 ? coord[2] : 0;
        allCoordinates.push([lon, lat, ele]);
      }
    }

    const geometry: GeoLineStringWithElevation = {
      type: 'LineString',
      coordinates: allCoordinates,
    };

    const bbox = bboxFromCoords(
      allCoordinates.map((c) => [c[0], c[1]] as [number, number]),
    );

    const legs: RouteLeg[] = response.trip.legs.map((leg) => ({
      distanceMeters: leg.summary.length * 1000, // Valhalla returns km
      durationSeconds: leg.summary.time,
    }));

    const distanceMeters = response.trip.summary.length * 1000;
    const estimatedDurationSeconds = response.trip.summary.time;

    this.logger.debug(
      `Route computed: ${(distanceMeters / 1000).toFixed(1)}km, ` +
      `${Math.round(estimatedDurationSeconds / 60)}min, ` +
      `${allCoordinates.length} points`,
    );

    return {
      geometry,
      bbox,
      distanceMeters,
      estimatedDurationSeconds,
      legs,
    };
  }
}
