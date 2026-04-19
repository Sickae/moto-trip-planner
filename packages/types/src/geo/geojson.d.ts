/** Minimal GeoJSON types — use these throughout the codebase for consistency */
export interface GeoPoint {
    type: 'Point';
    coordinates: [longitude: number, latitude: number];
}
export interface GeoLineString {
    type: 'LineString';
    coordinates: Array<[longitude: number, latitude: number]>;
}
export interface GeoLineStringWithElevation {
    type: 'LineString';
    coordinates: Array<[longitude: number, latitude: number, elevation: number]>;
}
export interface BoundingBox {
    minLon: number;
    minLat: number;
    maxLon: number;
    maxLat: number;
}
//# sourceMappingURL=geojson.d.ts.map