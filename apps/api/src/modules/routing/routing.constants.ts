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

/** Never optimize for shortest distance -- always prefer scenic routes */
export const MOTO_SHORTEST = false;
