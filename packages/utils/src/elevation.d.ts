import type { ElevationProfile } from '@moto/types';
/**
 * Build an elevation profile from an array of [longitude, latitude, elevation] coordinates.
 * Computes total ascent/descent, min/max elevation, and produces a sampled profile
 * with at most ~100 sample points for efficient rendering.
 */
export declare function buildElevationProfile(coordinates: [number, number, number][]): ElevationProfile;
//# sourceMappingURL=elevation.d.ts.map