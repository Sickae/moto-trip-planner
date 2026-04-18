import { create } from 'zustand';
import type { Trip } from '@moto/types';

interface TripState {
  trips: Trip[];
  currentTrip: Trip | null;
  isLoading: boolean;
  error: string | null;
  setCurrentTrip: (trip: Trip | null) => void;
  setTrips: (trips: Trip[]) => void;
  addTrip: (trip: Trip) => void;
  updateTrip: (trip: Trip) => void;
  removeTrip: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useTripStore = create<TripState>((set) => ({
  trips: [],
  currentTrip: null,
  isLoading: false,
  error: null,
  setCurrentTrip: (trip) => set({ currentTrip: trip }),
  setTrips: (trips) => set({ trips }),
  addTrip: (trip) => set((s) => ({ trips: [...s.trips, trip] })),
  updateTrip: (trip) =>
    set((s) => ({
      trips: s.trips.map((t) => (t.id === trip.id ? trip : t)),
      currentTrip: s.currentTrip?.id === trip.id ? trip : s.currentTrip,
    })),
  removeTrip: (id) =>
    set((s) => ({
      trips: s.trips.filter((t) => t.id !== id),
      currentTrip: s.currentTrip?.id === id ? null : s.currentTrip,
    })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
