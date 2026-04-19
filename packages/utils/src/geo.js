"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bboxFromCoords = bboxFromCoords;
exports.metersToKm = metersToKm;
exports.secondsToHms = secondsToHms;
exports.distanceBetweenPoints = distanceBetweenPoints;
/**
 * Compute a bounding box from an array of [longitude, latitude] coordinate pairs.
 */
function bboxFromCoords(coords) {
    if (coords.length === 0) {
        return { minLon: 0, minLat: 0, maxLon: 0, maxLat: 0 };
    }
    let minLon = Infinity;
    let minLat = Infinity;
    let maxLon = -Infinity;
    let maxLat = -Infinity;
    for (const [lon, lat] of coords) {
        if (lon < minLon)
            minLon = lon;
        if (lon > maxLon)
            maxLon = lon;
        if (lat < minLat)
            minLat = lat;
        if (lat > maxLat)
            maxLat = lat;
    }
    return { minLon, minLat, maxLon, maxLat };
}
/**
 * Convert meters to kilometers, rounded to 1 decimal place.
 */
function metersToKm(meters) {
    return Math.round((meters / 1000) * 10) / 10;
}
/**
 * Format a duration in seconds as "Xh Ym".
 */
function secondsToHms(seconds) {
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
function distanceBetweenPoints(lon1, lat1, lon2, lat2) {
    const EARTH_RADIUS_METERS = 6_371_000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return EARTH_RADIUS_METERS * c;
}
//# sourceMappingURL=geo.js.map