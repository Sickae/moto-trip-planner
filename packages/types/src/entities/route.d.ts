import type { RoutingMode, SurfaceType } from '../enums';
import type { GeoLineStringWithElevation, BoundingBox } from '../geo/geojson';
/**
 * Computed route — immutable snapshot of a routing result.
 * Separate from Trip (user intent) by design.
 */
export interface Route {
    id: string;
    tripId: string;
    geometry: GeoLineStringWithElevation;
    bbox: BoundingBox;
    routingMode: RoutingMode;
    distanceMeters: number;
    estimatedDurationSeconds: number;
    elevationProfile: ElevationProfile;
    segments: RouteSegment[];
    warnings: RouteWarning[];
    computedAt: Date;
}
export interface ElevationProfile {
    totalAscentMeters: number;
    totalDescentMeters: number;
    maxElevationMeters: number;
    minElevationMeters: number;
    /** Array of [distanceMeters, elevationMeters] sample points */
    samples: Array<[number, number]>;
}
export interface RouteSegment {
    startIndex: number;
    endIndex: number;
    surfaceType: SurfaceType;
    gradientPercent?: number;
    speedLimitKph?: number;
    isToll: boolean;
    isMotorway: boolean;
}
export interface RouteWarning {
    type: RouteWarningType;
    message: string;
    /** Coordinate index where the warning applies */
    atIndex?: number;
}
export declare enum RouteWarningType {
    STEEP_GRADIENT = "steep_gradient",
    INSUFFICIENT_CLEARANCE = "insufficient_clearance",
    LOW_FUEL = "low_fuel",
    MOTORWAY_SEGMENT = "motorway_segment",
    SEASONAL_CLOSURE = "seasonal_closure",
    UNKNOWN_SURFACE = "unknown_surface"
}
//# sourceMappingURL=route.d.ts.map