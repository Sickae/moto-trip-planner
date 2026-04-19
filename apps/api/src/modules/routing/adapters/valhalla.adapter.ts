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
  VALHALLA_OFFROAD_COSTING,
  OFFROAD_BICYCLE_TYPE,
  OFFROAD_USE_ROADS,
  OFFROAD_USE_HILLS,
  OFFROAD_USE_FERRY,
} from '../routing.constants';
import type {
  RoutingRequest,
  RouteResult,
  RouteLeg,
  ValhallaRouteResponse,
} from '../routing.types';

/** Decode a Valhalla precision-6 encoded polyline into [lon, lat] pairs. */
function decodePolyline6(encoded: string): Array<[number, number]> {
  const coords: Array<[number, number]> = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    coords.push([lng / 1e6, lat / 1e6]);
  }

  return coords;
}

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

    const isOffRoad = request.mode === 'off_road';

    const costing = isOffRoad ? VALHALLA_OFFROAD_COSTING : VALHALLA_MOTO_COSTING;
    const costingOptions = isOffRoad
      ? {
          bicycle: {
            bicycle_type: OFFROAD_BICYCLE_TYPE,
            use_roads: OFFROAD_USE_ROADS,
            use_hills: OFFROAD_USE_HILLS,
            use_ferry: OFFROAD_USE_FERRY,
          },
        }
      : {
          motorcycle: {
            use_highways: MOTO_USE_HIGHWAYS,
            use_tolls: MOTO_USE_TOLLS,
            use_trails: MOTO_USE_TRAILS,
          },
        };

    const payload = {
      locations,
      costing,
      costing_options: costingOptions,
      directions_options: {
        units: 'km',
      },
    };

    this.logger.debug(
      `Routing ${locations.length} waypoints via Valhalla (costing=${costing}, mode=${request.mode})`,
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
      const decoded = decodePolyline6(leg.shape);

      for (let j = 0; j < decoded.length; j++) {
        // Skip the first point of subsequent legs to avoid duplicates at junctions
        if (i > 0 && j === 0) continue;
        const [lon, lat] = decoded[j]!;
        allCoordinates.push([lon, lat, 0]);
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
