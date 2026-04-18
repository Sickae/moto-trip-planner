import { describe, it, expect, beforeEach } from 'vitest';
import { useWaypointStore } from '../waypoint.store';
import type { GeoPoint } from '@moto/types';

const mockLocation: GeoPoint = { type: 'Point', coordinates: [11.5, 47.1] };

describe('useWaypointStore', () => {
  beforeEach(() => {
    useWaypointStore.setState({ waypoints: [] });
  });

  it('starts with empty waypoints', () => {
    expect(useWaypointStore.getState().waypoints).toHaveLength(0);
  });

  it('adds waypoints with auto-generated IDs and sequential positions', () => {
    const { addWaypoint } = useWaypointStore.getState();
    addWaypoint({ location: mockLocation, isSnapToRoad: true });
    addWaypoint({ location: { type: 'Point', coordinates: [11.6, 47.2] }, isSnapToRoad: false });

    const { waypoints } = useWaypointStore.getState();
    expect(waypoints).toHaveLength(2);
    expect(waypoints[0]!.id).toBeTruthy();
    expect(waypoints[0]!.position).toBe(0);
    expect(waypoints[1]!.position).toBe(1);
  });

  it('adds waypoints with unique IDs', () => {
    const { addWaypoint } = useWaypointStore.getState();
    addWaypoint({ location: mockLocation, isSnapToRoad: true });
    addWaypoint({ location: mockLocation, isSnapToRoad: true });

    const { waypoints } = useWaypointStore.getState();
    expect(waypoints[0]!.id).not.toBe(waypoints[1]!.id);
  });

  it('removes a waypoint by ID and re-sequences positions', () => {
    const { addWaypoint } = useWaypointStore.getState();
    addWaypoint({ location: mockLocation, isSnapToRoad: true });
    addWaypoint({ location: { type: 'Point', coordinates: [11.6, 47.2] }, isSnapToRoad: true });
    addWaypoint({ location: { type: 'Point', coordinates: [11.7, 47.3] }, isSnapToRoad: true });

    const idToRemove = useWaypointStore.getState().waypoints[1]!.id;
    useWaypointStore.getState().removeWaypoint(idToRemove);

    const { waypoints } = useWaypointStore.getState();
    expect(waypoints).toHaveLength(2);
    expect(waypoints.map((w) => w.position)).toEqual([0, 1]);
  });

  it('reorders waypoints and updates positions', () => {
    const { addWaypoint } = useWaypointStore.getState();
    addWaypoint({ location: mockLocation, isSnapToRoad: true });
    addWaypoint({ location: { type: 'Point', coordinates: [11.6, 47.2] }, isSnapToRoad: true });
    addWaypoint({ location: { type: 'Point', coordinates: [11.7, 47.3] }, isSnapToRoad: true });

    const ids = useWaypointStore.getState().waypoints.map((w) => w.id);
    // Reverse order
    useWaypointStore.getState().reorderWaypoints([ids[2]!, ids[1]!, ids[0]!]);

    const { waypoints } = useWaypointStore.getState();
    expect(waypoints[0]!.id).toBe(ids[2]);
    expect(waypoints[0]!.position).toBe(0);
    expect(waypoints[2]!.id).toBe(ids[0]);
    expect(waypoints[2]!.position).toBe(2);
  });

  it('clears all waypoints', () => {
    const { addWaypoint, clearWaypoints } = useWaypointStore.getState();
    addWaypoint({ location: mockLocation, isSnapToRoad: true });
    addWaypoint({ location: mockLocation, isSnapToRoad: true });
    clearWaypoints();

    expect(useWaypointStore.getState().waypoints).toHaveLength(0);
  });
});
