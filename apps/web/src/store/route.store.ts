import { create } from 'zustand';
import type { Route } from '@moto/types';

interface RouteState {
  activeRoute: Route | null;
  isComputing: boolean;
  error: string | null;
  setRoute: (route: Route | null) => void;
  setComputing: (computing: boolean) => void;
  setError: (error: string | null) => void;
  clearRoute: () => void;
}

export const useRouteStore = create<RouteState>((set) => ({
  activeRoute: null,
  isComputing: false,
  error: null,
  setRoute: (route) => set({ activeRoute: route, isComputing: false, error: null }),
  setComputing: (isComputing) => set({ isComputing }),
  setError: (error) => set({ error, isComputing: false }),
  clearRoute: () => set({ activeRoute: null, error: null }),
}));
