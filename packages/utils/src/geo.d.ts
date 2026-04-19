import type { BoundingBox } from '@moto/types';
/**
 * Compute a bounding box from an array of [longitude, latitude] coordinate pairs.
 */
export declare function bboxFromCoords(coords: [number, number][]): BoundingBox;
/**
 * Convert meters to kilometers, rounded to 1 decimal place.
 */
export declare function metersToKm(meters: number): number;
/**
 * Format a duration in seconds as "Xh Ym".
 */
export declare function secondsToHms(seconds: number): string;
/**
 * Calculate the distance between two geographic points using the Haversine formula.
 * Returns distance in meters.
 */
export declare function distanceBetweenPoints(lon1: number, lat1: number, lon2: number, lat2: number): number;
//# sourceMappingURL=geo.d.ts.map