interface GpxParseResult {
    name?: string;
    coordinates: [number, number, number][];
}
/**
 * Parse a GPX XML string and extract track points with elevation.
 * Supports GPX 1.1 format with <trk>/<trkseg>/<trkpt> structure.
 */
export declare function parseGpx(xml: string): GpxParseResult;
/**
 * Build a GPX 1.1 XML string from a track name and coordinates.
 * Each coordinate is [longitude, latitude, elevation].
 */
export declare function buildGpx(name: string, coordinates: [number, number, number][]): string;
export {};
//# sourceMappingURL=gpx.d.ts.map