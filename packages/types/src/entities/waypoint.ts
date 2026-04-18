import type { GeoPoint } from '../geo/geojson';

export interface Waypoint {
  id: string;
  tripId: string;
  position: number; // ordering index
  location: GeoPoint;
  label?: string;
  notes?: string;
  isSnapToRoad: boolean;
}
