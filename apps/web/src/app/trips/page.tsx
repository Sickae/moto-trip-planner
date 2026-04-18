'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import type { Trip } from '@moto/types';
import { metersToKm } from '@moto/utils';
import { getTrips, createTrip } from '@/lib/trips.api';
import { RoutingMode } from '@moto/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export default function TripsPage() {
  const { getToken } = useAuth();
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const data = await getTrips(token);
        setTrips(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load trips');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [getToken]);

  const handleNewTrip = async () => {
    const token = await getToken();
    if (!token) return;
    try {
      const trip = await createTrip(token, {
        title: 'New Trip',
        routingMode: RoutingMode.ON_ROAD,
      });
      router.push(`/map?tripId=${trip.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create trip');
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-100">Your Trips</h1>
          <Button onClick={handleNewTrip}>+ New Trip</Button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-900/30 border border-red-800 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {trips.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-900 py-16 text-center">
            <p className="mb-2 text-slate-400">No trips yet</p>
            <p className="mb-6 text-sm text-slate-600">Create your first motorcycle trip to get started.</p>
            <Button onClick={handleNewTrip}>+ New Trip</Button>
          </div>
        ) : (
          <div className="grid gap-3">
            {trips.map((trip) => (
              <button
                key={trip.id}
                onClick={() => router.push(`/map?tripId=${trip.id}`)}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-5 py-4 text-left transition-colors hover:border-slate-700 hover:bg-slate-800/70"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-slate-100">{trip.title}</span>
                  <div className="flex items-center gap-2">
                    <Badge value={trip.routingMode} />
                    <Badge value={trip.status} />
                    <span className="text-xs text-slate-500">
                      {trip.waypoints.length} waypoints
                    </span>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <div>{new Date(trip.updatedAt).toLocaleDateString()}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
