'use client';

import { MapView } from './map-view';
import { TripSidebar } from '../sidebar/trip-sidebar';
import { ElevationPanel } from '../elevation/elevation-panel';

export function MapShell() {
  return (
    <div className="flex h-full w-full">
      <TripSidebar />
      <div className="relative flex-1">
        <MapView />
        <ElevationPanel />
      </div>
    </div>
  );
}
