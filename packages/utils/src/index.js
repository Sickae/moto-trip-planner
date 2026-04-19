"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildElevationProfile = exports.buildGpx = exports.parseGpx = exports.distanceBetweenPoints = exports.secondsToHms = exports.metersToKm = exports.bboxFromCoords = void 0;
var geo_1 = require("./geo");
Object.defineProperty(exports, "bboxFromCoords", { enumerable: true, get: function () { return geo_1.bboxFromCoords; } });
Object.defineProperty(exports, "metersToKm", { enumerable: true, get: function () { return geo_1.metersToKm; } });
Object.defineProperty(exports, "secondsToHms", { enumerable: true, get: function () { return geo_1.secondsToHms; } });
Object.defineProperty(exports, "distanceBetweenPoints", { enumerable: true, get: function () { return geo_1.distanceBetweenPoints; } });
var gpx_1 = require("./gpx");
Object.defineProperty(exports, "parseGpx", { enumerable: true, get: function () { return gpx_1.parseGpx; } });
Object.defineProperty(exports, "buildGpx", { enumerable: true, get: function () { return gpx_1.buildGpx; } });
var elevation_1 = require("./elevation");
Object.defineProperty(exports, "buildElevationProfile", { enumerable: true, get: function () { return elevation_1.buildElevationProfile; } });
//# sourceMappingURL=index.js.map