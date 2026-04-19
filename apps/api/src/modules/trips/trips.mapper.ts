import type { Waypoint } from '@moto/types';
import type { WaypointEntity } from '../../database/entities/waypoint.entity';

export function serializeWaypoint(entity: WaypointEntity): Waypoint {
  const waypoint: Waypoint = {
    id: entity.id,
    tripId: entity.tripId,
    position: entity.position,
    location: {
      type: 'Point',
      coordinates: [entity.longitude, entity.latitude],
    },
    isSnapToRoad: entity.isSnapToRoad,
  };
  if (entity.label != null) waypoint.label = entity.label;
  if (entity.notes != null) waypoint.notes = entity.notes;
  return waypoint;
}

export function serializeWaypoints(entities: WaypointEntity[]): Waypoint[] {
  return entities.map(serializeWaypoint);
}
