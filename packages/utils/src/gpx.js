"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseGpx = parseGpx;
exports.buildGpx = buildGpx;
const fast_xml_parser_1 = require("fast-xml-parser");
/**
 * Parse a GPX XML string and extract track points with elevation.
 * Supports GPX 1.1 format with <trk>/<trkseg>/<trkpt> structure.
 */
function parseGpx(xml) {
    const parser = new fast_xml_parser_1.XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: '@_',
        isArray: (tagName) => {
            return ['trk', 'trkseg', 'trkpt'].includes(tagName);
        },
    });
    const parsed = parser.parse(xml);
    const gpx = parsed['gpx'];
    if (!gpx) {
        throw new Error('Invalid GPX: missing <gpx> root element');
    }
    const tracks = gpx['trk'];
    if (!tracks || tracks.length === 0) {
        throw new Error('Invalid GPX: no <trk> elements found');
    }
    const firstTrack = tracks[0];
    if (!firstTrack) {
        throw new Error('Invalid GPX: empty track');
    }
    const name = firstTrack['name'];
    const segments = firstTrack['trkseg'];
    if (!segments || segments.length === 0) {
        throw new Error('Invalid GPX: no <trkseg> elements found');
    }
    const coordinates = [];
    for (const segment of segments) {
        const points = segment['trkpt'];
        if (!points)
            continue;
        for (const point of points) {
            const lat = parseFloat(point['@_lat']);
            const lon = parseFloat(point['@_lon']);
            const ele = point['ele'] !== undefined ? parseFloat(point['ele']) : 0;
            if (Number.isNaN(lat) || Number.isNaN(lon)) {
                continue;
            }
            coordinates.push([lon, lat, Number.isNaN(ele) ? 0 : ele]);
        }
    }
    return { ...(name !== undefined && { name }), coordinates };
}
/**
 * Build a GPX 1.1 XML string from a track name and coordinates.
 * Each coordinate is [longitude, latitude, elevation].
 */
function buildGpx(name, coordinates) {
    const trkpts = coordinates.map(([lon, lat, ele]) => ({
        '@_lat': lat.toFixed(6),
        '@_lon': lon.toFixed(6),
        ele: ele.toFixed(1),
    }));
    const gpxObject = {
        '?xml': { '@_version': '1.0', '@_encoding': 'UTF-8' },
        gpx: {
            '@_xmlns': 'http://www.topografix.com/GPX/1/1',
            '@_version': '1.1',
            '@_creator': 'Moto Trip Planner',
            '@_xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
            '@_xsi:schemaLocation': 'http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd',
            metadata: {
                name,
                time: new Date().toISOString(),
            },
            trk: {
                name,
                trkseg: {
                    trkpt: trkpts,
                },
            },
        },
    };
    const builder = new fast_xml_parser_1.XMLBuilder({
        ignoreAttributes: false,
        attributeNamePrefix: '@_',
        format: true,
        indentBy: '  ',
        processEntities: true,
        suppressEmptyNode: false,
    });
    return builder.build(gpxObject);
}
//# sourceMappingURL=gpx.js.map