import { create } from 'zustand';
import type { Waypoint } from '@moto/types';

interface WaypointState {
  waypoints: Waypoint[];
  addWaypoint: (waypoint: Omit<Waypoint, 'id' | 'tripId' | 'position'>) => void;
  removeWaypoint: (id: string) => void;
  reorderWaypoints: (orderedIds: string[]) => void;
  setWaypoints: (waypoints: Waypoint[]) => void;
  clearWaypoints: () => void;
}

let tempIdCounter = 0;

function nextTempId(): string {
  tempIdCounter += 1;
  return `temp-wp-${tempIdCounter}-${Date.now()}`;
}

export const useWaypointStore = create<WaypointState>((set) => ({
  waypoints: [],

  addWaypoint: (wp) =>
    set((s) => {
      const newWaypoint: Waypoint = {
        ...wp,
        id: nextTempId(),
        tripId: '',
        position: s.waypoints.length,
      };
      return { waypoints: [...s.waypoints, newWaypoint] };
    }),

  removeWaypoint: (id) =>
    set((s) => ({
      waypoints: s.waypoints
        .filter((w) => w.id !== id)
        .map((w, i) => ({ ...w, position: i })),
    })),

  reorderWaypoints: (orderedIds) =>
    set((s) => {
      const byId = new Map(s.waypoints.map((w) => [w.id, w]));
      const reordered: Waypoint[] = [];
      for (let i = 0; i < orderedIds.length; i++) {
        const wp = byId.get(orderedIds[i]!);
        if (wp) {
          reordered.push({ ...wp, position: i });
        }
      }
      return { waypoints: reordered };
    }),

  setWaypoints: (waypoints) => set({ waypoints }),

  clearWaypoints: () => set({ waypoints: [] }),
}));
