import type { BoundingBox } from '@moto/types';

/**
 * Compute a bounding box from an array of [longitude, latitude] coordinate pairs.
 */
export function bboxFromCoords(coords: [number, number][]): BoundingBox {
  if (coords.length === 0) {
    return { minLon: 0, minLat: 0, maxLon: 0, maxLat: 0 };
  }

  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;

  for (const [lon, lat] of coords) {
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }

  return { minLon, minLat, maxLon, maxLat };
}

/**
 * Convert meters to kilometers, rounded to 1 decimal place.
 */
export function metersToKm(meters: number): number {
  return Math.round((meters / 1000) * 10) / 10;
}

/**
 * Format a duration in seconds as "Xh Ym".
 */
export function secondsToHms(seconds: number): string {
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }
  return `${hours}h ${minutes}m`;
}

/**
 * Calculate the distance between two geographic points using the Haversine formula.
 * Returns distance in meters.
 */
export function distanceBetweenPoints(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number,
): number {
  const EARTH_RADIUS_METERS = 6_371_000;

  const toRad = (deg: number): number => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_METERS * c;
}
