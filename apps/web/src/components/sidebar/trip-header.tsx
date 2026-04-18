'use client';

import { useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { RoutingMode } from '@moto/types';
import { useTripStore } from '@/store/trip.store';
import { createTrip, updateTrip } from '@/lib/trips.api';

export function TripHeader() {
  const { getToken } = useAuth();
  const { currentTrip, setCurrentTrip } = useTripStore();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(currentTrip?.title ?? '');

  const handleNewTrip = async () => {
    const token = await getToken();
    if (!token) return;
    const trip = await createTrip(token, {
      title: 'New Trip',
      routingMode: RoutingMode.ON_ROAD,
    });
    setCurrentTrip(trip);
  };

  if (!currentTrip) {
    return (
      <div className="p-4">
        <button
          onClick={handleNewTrip}
          className="w-full rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-400"
        >
          + New Trip
        </button>
      </div>
    );
  }

  const handleTitleSave = async () => {
    setIsEditing(false);
    if (title.trim() && title !== currentTrip.title) {
      const token = await getToken();
      if (!token) return;
      const updated = await updateTrip(token, currentTrip.id, { title: title.trim() });
      setCurrentTrip(updated);
    }
  };

  const handleModeToggle = async (mode: RoutingMode) => {
    setCurrentTrip({ ...currentTrip, routingMode: mode });
    const token = await getToken();
    if (!token) return;
    try {
      await updateTrip(token, currentTrip.id, { routingMode: mode });
    } catch {
      // Revert on failure
      setCurrentTrip(currentTrip);
    }
  };

  return (
    <div className="border-b border-slate-800 p-4">
      {isEditing ? (
        <input
          className="w-full rounded bg-slate-800 px-2 py-1 text-sm text-slate-100 outline-none focus:ring-1 focus:ring-orange-500"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleTitleSave}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleTitleSave();
            if (e.key === 'Escape') setIsEditing(false);
          }}
          autoFocus
        />
      ) : (
        <h2
          className="cursor-pointer truncate text-sm font-semibold text-slate-100 hover:text-orange-400"
          onClick={() => {
            setTitle(currentTrip.title);
            setIsEditing(true);
          }}
          title="Click to edit"
        >
          {currentTrip.title}
        </h2>
      )}

      <div className="mt-2 flex gap-1">
        {[RoutingMode.ON_ROAD, RoutingMode.OFF_ROAD].map((mode) => (
          <button
            key={mode}
            onClick={() => handleModeToggle(mode)}
            className={`flex-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
              currentTrip.routingMode === mode
                ? 'bg-orange-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {mode === RoutingMode.ON_ROAD ? 'On-Road' : 'Off-Road'}
          </button>
        ))}
      </div>
    </div>
  );
}
