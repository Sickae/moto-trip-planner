'use client';

import { useState } from 'react';
import { useRouteStore } from '@/store/route.store';
import { ElevationChart } from './elevation-chart';
import { metersToKm, secondsToHms } from '@moto/utils';

export function ElevationPanel() {
  const { activeRoute } = useRouteStore();
  const [collapsed, setCollapsed] = useState(false);

  if (!activeRoute) return null;

  const { elevationProfile, distanceMeters, estimatedDurationSeconds } = activeRoute;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 border-t border-slate-800 bg-slate-900/95 backdrop-blur">
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="flex w-full items-center justify-between px-4 py-2 text-xs text-slate-400 hover:text-slate-200 transition-colors"
      >
        <div className="flex items-center gap-4">
          <span className="font-semibold uppercase tracking-wider">Elevation Profile</span>
          <span className="text-slate-500">
            {metersToKm(distanceMeters)} km · {secondsToHms(estimatedDurationSeconds)}
          </span>
          <span className="text-green-400">
            ↑ {elevationProfile.totalAscentMeters}m
          </span>
          <span className="text-red-400">
            ↓ {elevationProfile.totalDescentMeters}m
          </span>
        </div>
        <span className="text-slate-600">{collapsed ? '▲' : '▼'}</span>
      </button>

      {!collapsed && (
        <div className="h-36 px-2 pb-2">
          <ElevationChart
            profile={elevationProfile}
            totalDistance={distanceMeters}
          />
        </div>
      )}
    </div>
  );
}
