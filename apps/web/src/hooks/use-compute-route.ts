'use client';

import { useEffect, useRef } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useWaypointStore } from '@/store/waypoint.store';
import { useRouteStore } from '@/store/route.store';
import { useTripStore } from '@/store/trip.store';
import { computeRoute } from '@/lib/trips.api';

const DEBOUNCE_MS = 800;

/**
 * Debounced auto-compute: watches the waypoint list and recomputes
 * the route via API whenever >= 2 waypoints are present.
 * Clears the route when fewer than 2 waypoints remain.
 */
export function useComputeRoute() {
  const { waypoints } = useWaypointStore();
  const { setRoute, setComputing, setError, clearRoute } = useRouteStore();
  const { currentTrip } = useTripStore();
  const { getToken } = useAuth();
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    clearTimeout(timerRef.current);

    if (waypoints.length < 2) {
      clearRoute();
      return;
    }

    if (!currentTrip) return;

    timerRef.current = setTimeout(async () => {
      const token = await getToken();
      if (!token) return;

      setComputing(true);
      setError(null);

      try {
        const route = await computeRoute(token, currentTrip.id);
        setRoute(route);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Route computation failed');
      } finally {
        setComputing(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timerRef.current);
  }, [waypoints.length, currentTrip?.id]); // eslint-disable-line react-hooks/exhaustive-deps
}
