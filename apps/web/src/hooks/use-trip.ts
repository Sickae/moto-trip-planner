'use client';

import { useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useTripStore } from '@/store/trip.store';
import { useWaypointStore } from '@/store/waypoint.store';
import { useRouteStore } from '@/store/route.store';
import { getTrip, getRoute } from '@/lib/trips.api';

/**
 * Loads a trip (with waypoints and active route) into the global stores.
 * Safe to call with null — does nothing in that case.
 */
export function useTrip(tripId: string | null) {
  const { getToken } = useAuth();
  const { setCurrentTrip, setLoading, setError } = useTripStore();
  const { setWaypoints } = useWaypointStore();
  const { setRoute } = useRouteStore();

  useEffect(() => {
    if (!tripId) return;

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = await getToken();
        if (!token || cancelled) return;

        const trip = await getTrip(token, tripId);
        if (cancelled) return;

        setCurrentTrip(trip);
        setWaypoints(trip.waypoints ?? []);

        if (trip.activeRouteId) {
          const route = await getRoute(token, trip.activeRouteId);
          if (!cancelled) setRoute(route);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load trip');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [tripId]); // eslint-disable-line react-hooks/exhaustive-deps
}
