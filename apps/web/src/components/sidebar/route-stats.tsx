'use client';

import { useRouteStore } from '@/store/route.store';
import { metersToKm, secondsToHms } from '@moto/utils';

export function RouteStats() {
  const { activeRoute } = useRouteStore();

  if (!activeRoute) return null;

  const stats = [
    {
      label: 'Distance',
      value: `${metersToKm(activeRoute.distanceMeters)} km`,
    },
    {
      label: 'Duration',
      value: secondsToHms(activeRoute.estimatedDurationSeconds),
    },
    {
      label: 'Ascent',
      value: `${Math.round(activeRoute.elevationProfile.totalAscentMeters)} m`,
      icon: '\u2191',
    },
    {
      label: 'Descent',
      value: `${Math.round(activeRoute.elevationProfile.totalDescentMeters)} m`,
      icon: '\u2193',
    },
  ];

  return (
    <div className="border-t border-slate-800 p-4">
      <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
        Route Stats
      </p>
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg bg-slate-800/50 px-3 py-2">
            <p className="text-xs text-slate-500">
              {stat.icon ? `${stat.icon} ` : ''}
              {stat.label}
            </p>
            <p className="font-mono text-sm font-semibold text-slate-100">
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
