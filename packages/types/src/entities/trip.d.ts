import type { RoutingMode, TripStatus } from '../enums';
import type { Waypoint } from './waypoint';
/** User-owned trip — represents intent (where to go, how) */
export interface Trip {
    id: string;
    userId: string;
    bikeProfileId?: string;
    title: string;
    description?: string;
    status: TripStatus;
    routingMode: RoutingMode;
    waypoints: Waypoint[];
    /** ID of the most recently computed Route for this trip */
    activeRouteId?: string;
    isPublic: boolean;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}
export interface CreateTripInput {
    title: string;
    description?: string;
    routingMode: RoutingMode;
    bikeProfileId?: string;
    tags?: string[];
}
//# sourceMappingURL=trip.d.ts.map