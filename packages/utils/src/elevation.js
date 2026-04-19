"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildElevationProfile = buildElevationProfile;
const geo_1 = require("./geo");
/**
 * Build an elevation profile from an array of [longitude, latitude, elevation] coordinates.
 * Computes total ascent/descent, min/max elevation, and produces a sampled profile
 * with at most ~100 sample points for efficient rendering.
 */
function buildElevationProfile(coordinates) {
    if (coordinates.length === 0) {
        return {
            totalAscentMeters: 0,
            totalDescentMeters: 0,
            maxElevationMeters: 0,
            minElevationMeters: 0,
            samples: [],
        };
    }
    if (coordinates.length === 1) {
        const elevation = coordinates[0][2];
        return {
            totalAscentMeters: 0,
            totalDescentMeters: 0,
            maxElevationMeters: elevation,
            minElevationMeters: elevation,
            samples: [[0, elevation]],
        };
    }
    let totalAscent = 0;
    let totalDescent = 0;
    let maxElevation = -Infinity;
    let minElevation = Infinity;
    // Build cumulative distance array
    const cumulativeDistances = [0];
    for (let i = 1; i < coordinates.length; i++) {
        const prev = coordinates[i - 1];
        const curr = coordinates[i];
        const segmentDistance = (0, geo_1.distanceBetweenPoints)(prev[0], prev[1], curr[0], curr[1]);
        cumulativeDistances.push(cumulativeDistances[i - 1] + segmentDistance);
        const elevationDiff = curr[2] - prev[2];
        if (elevationDiff > 0) {
            totalAscent += elevationDiff;
        }
        else {
            totalDescent += Math.abs(elevationDiff);
        }
    }
    for (const coord of coordinates) {
        if (coord[2] > maxElevation)
            maxElevation = coord[2];
        if (coord[2] < minElevation)
            minElevation = coord[2];
    }
    // Sample at most 100 points, evenly spaced along the route distance
    const MAX_SAMPLES = 100;
    const totalDistance = cumulativeDistances[cumulativeDistances.length - 1];
    const samples = [];
    if (coordinates.length <= MAX_SAMPLES) {
        // Use all points
        for (let i = 0; i < coordinates.length; i++) {
            samples.push([
                Math.round(cumulativeDistances[i]),
                Math.round(coordinates[i][2] * 10) / 10,
            ]);
        }
    }
    else {
        // Sample evenly
        const interval = totalDistance / (MAX_SAMPLES - 1);
        let nextSampleDistance = 0;
        let coordIndex = 0;
        for (let s = 0; s < MAX_SAMPLES; s++) {
            // Advance coordIndex to the segment containing nextSampleDistance
            while (coordIndex < coordinates.length - 2 &&
                cumulativeDistances[coordIndex + 1] < nextSampleDistance) {
                coordIndex++;
            }
            // Interpolate elevation between coordIndex and coordIndex+1
            const segStart = cumulativeDistances[coordIndex];
            const segEnd = cumulativeDistances[coordIndex + 1];
            const segLength = segEnd - segStart;
            let elevation;
            if (segLength === 0) {
                elevation = coordinates[coordIndex][2];
            }
            else {
                const fraction = (nextSampleDistance - segStart) / segLength;
                const elStart = coordinates[coordIndex][2];
                const elEnd = coordinates[coordIndex + 1][2];
                elevation = elStart + fraction * (elEnd - elStart);
            }
            samples.push([
                Math.round(nextSampleDistance),
                Math.round(elevation * 10) / 10,
            ]);
            nextSampleDistance += interval;
        }
    }
    return {
        totalAscentMeters: Math.round(totalAscent),
        totalDescentMeters: Math.round(totalDescent),
        maxElevationMeters: Math.round(maxElevation * 10) / 10,
        minElevationMeters: Math.round(minElevation * 10) / 10,
        samples,
    };
}
//# sourceMappingURL=elevation.js.map