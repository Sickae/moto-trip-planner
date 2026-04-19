import type { POICategory } from '../enums';
import type { GeoPoint } from '../geo/geojson';
export interface POI {
    id: string;
    name: string;
    category: POICategory;
    location: GeoPoint;
    address?: string;
    phone?: string;
    url?: string;
    openingHours?: string;
    notes?: string;
    /** OSM node/way ID for attribution */
    osmId?: string;
    updatedAt: Date;
}
//# sourceMappingURL=poi.d.ts.map