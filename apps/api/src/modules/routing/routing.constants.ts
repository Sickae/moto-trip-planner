/** Valhalla costing model for motorcycles */
export const VALHALLA_MOTO_COSTING = 'motorcycle';

/** Strongly prefer non-highway roads for scenic riding */
export const MOTO_USE_HIGHWAYS = 0.1;

/** Avoid tolls entirely */
export const MOTO_USE_TOLLS = 0.0;

/** Mostly avoid ferries */
export const MOTO_USE_FERRY = 0.3;

/** Neutral on trails for on-road mode */
export const MOTO_USE_TRAILS = 0.5;

/**
 * Off-road mode uses bicycle/Mountain costing instead of motorcycle.
 * Motorcycle costing is fundamentally a paved-road model — even use_trails=1.0
 * only reduces the trail penalty without penalising paved roads.
 * Mountain bike costing actively prefers tracks, gravel, and unpaved ways.
 */
export const VALHALLA_OFFROAD_COSTING = 'bicycle';
export const OFFROAD_BICYCLE_TYPE = 'Mountain';
/** Strongly avoid paved roads in favour of tracks/paths */
export const OFFROAD_USE_ROADS = 0.1;
export const OFFROAD_USE_HILLS = 0.5;
export const OFFROAD_USE_FERRY = 0.0;

/** Never optimize for shortest distance -- always prefer scenic routes */
export const MOTO_SHORTEST = false;
