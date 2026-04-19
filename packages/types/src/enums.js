"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POICategory = exports.TripStatus = exports.RoutingMode = exports.TrailDifficulty = exports.SurfaceType = void 0;
var SurfaceType;
(function (SurfaceType) {
    SurfaceType["ASPHALT"] = "asphalt";
    SurfaceType["CONCRETE"] = "concrete";
    SurfaceType["GRAVEL"] = "gravel";
    SurfaceType["DIRT"] = "dirt";
    SurfaceType["SAND"] = "sand";
    SurfaceType["MUD"] = "mud";
    SurfaceType["ROCK"] = "rock";
    SurfaceType["UNKNOWN"] = "unknown";
})(SurfaceType || (exports.SurfaceType = SurfaceType = {}));
var TrailDifficulty;
(function (TrailDifficulty) {
    TrailDifficulty["EASY"] = "easy";
    TrailDifficulty["MODERATE"] = "moderate";
    TrailDifficulty["HARD"] = "hard";
    TrailDifficulty["EXTREME"] = "extreme";
})(TrailDifficulty || (exports.TrailDifficulty = TrailDifficulty = {}));
var RoutingMode;
(function (RoutingMode) {
    RoutingMode["ON_ROAD"] = "on_road";
    RoutingMode["OFF_ROAD"] = "off_road";
    RoutingMode["MIXED"] = "mixed";
})(RoutingMode || (exports.RoutingMode = RoutingMode = {}));
var TripStatus;
(function (TripStatus) {
    TripStatus["DRAFT"] = "draft";
    TripStatus["PLANNED"] = "planned";
    TripStatus["COMPLETED"] = "completed";
    TripStatus["ARCHIVED"] = "archived";
})(TripStatus || (exports.TripStatus = TripStatus = {}));
var POICategory;
(function (POICategory) {
    POICategory["FUEL"] = "fuel";
    POICategory["MECHANIC"] = "mechanic";
    POICategory["TYRE_SHOP"] = "tyre_shop";
    POICategory["VIEWPOINT"] = "viewpoint";
    POICategory["CAMPING"] = "camping";
    POICategory["CAFE"] = "cafe";
    POICategory["ACCOMMODATION"] = "accommodation";
    POICategory["RALLY_POINT"] = "rally_point";
})(POICategory || (exports.POICategory = POICategory = {}));
//# sourceMappingURL=enums.js.map