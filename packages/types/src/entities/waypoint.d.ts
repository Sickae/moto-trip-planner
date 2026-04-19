import type { GeoPoint } from '../geo/geojson';
export interface Waypoint {
    id: string;
    tripId: string;
    position: number;
    location: GeoPoint;
    label?: string;
    notes?: string;
    isSnapToRoad: boolean;
}
//# sourceMappingURL=waypoint.d.ts.map