'use client';

import { use } from 'react';
import { useTrip } from '@/hooks/use-trip';
import { MapShell } from '@/components/map/map-shell';
import { useTripStore } from '@/store/trip.store';
import { Spinner } from '@/components/ui/spinner';

interface Props {
  params: Promise<{ tripId: string }>;
}

export default function TripPage({ params }: Props) {
  const { tripId } = use(params);
  useTrip(tripId);

  const { isLoading, error } = useTripStore();

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-950">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-950">
        <div className="text-center">
          <p className="text-red-400">{error}</p>
          <a href="/trips" className="mt-4 text-sm text-orange-500 hover:underline">
            Back to trips
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden">
      <MapShell />
    </div>
  );
}
