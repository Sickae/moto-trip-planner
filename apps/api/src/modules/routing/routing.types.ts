import type {
  RoutingMode,
  GeoLineStringWithElevation,
  BoundingBox,
} from '@moto/types';

export interface RoutingRequest {
  waypoints: Array<{ longitude: number; latitude: number }>;
  mode: RoutingMode;
}

export interface RouteResult {
  geometry: GeoLineStringWithElevation;
  bbox: BoundingBox;
  distanceMeters: number;
  estimatedDurationSeconds: number;
  legs: RouteLeg[];
}

export interface RouteLeg {
  distanceMeters: number;
  durationSeconds: number;
}

/** Partial typing for the Valhalla /route response body */
export interface ValhallaRouteResponse {
  trip: {
    legs: Array<{
      shape: string;
      summary: {
        length: number; // km
        time: number; // seconds
      };
    }>;
    summary: {
      length: number;
      time: number;
    };
    status_message: string;
  };
}

/** Valhalla GeoJSON shape response (when shape_format=geojson) */
export interface ValhallaGeoJsonShape {
  type: 'LineString';
  coordinates: Array<[number, number] | [number, number, number]>;
}
