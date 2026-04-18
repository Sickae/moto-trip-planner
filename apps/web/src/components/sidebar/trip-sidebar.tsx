'use client';

import { UserButton } from '@clerk/nextjs';
import { TripHeader } from './trip-header';
import { WaypointList } from './waypoint-list';
import { RouteStats } from './route-stats';
import { GpxControls } from './gpx-controls';

export function TripSidebar() {
  return (
    <aside className="flex h-full w-80 flex-shrink-0 flex-col border-r border-slate-800 bg-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-orange-500">MOTO</span>
          <span className="text-xs uppercase tracking-widest text-slate-500">
            Trip Planner
          </span>
        </div>
        <UserButton afterSignOutUrl="/sign-in" />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        <TripHeader />
        <WaypointList />
        <RouteStats />
        <GpxControls />
      </div>
    </aside>
  );
}
