import { create } from 'zustand';
import type { Map as MapLibreMap } from 'maplibre-gl';

interface Viewport {
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;
}

interface MapState {
  map: MapLibreMap | null;
  viewport: Viewport;
  setMap: (map: MapLibreMap | null) => void;
  setViewport: (viewport: Partial<Viewport>) => void;
  flyTo: (center: [number, number], zoom?: number) => void;
}

export const useMapStore = create<MapState>((set, get) => ({
  map: null,
  viewport: {
    center: [10, 47],
    zoom: 6,
    bearing: 0,
    pitch: 0,
  },
  setMap: (map) => set({ map }),
  setViewport: (vp) => set((s) => ({ viewport: { ...s.viewport, ...vp } })),
  flyTo: (center, zoom = 12) => {
    const { map } = get();
    map?.flyTo({ center, zoom, duration: 1000 });
  },
}));
