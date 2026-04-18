'use client';

import { useEffect } from 'react';
import type { MapMouseEvent } from 'maplibre-gl';
import { useMapStore } from '@/store/map.store';
import { useWaypointStore } from '@/store/waypoint.store';

export function ClickToAddWaypoint() {
  const { map } = useMapStore();
  const { addWaypoint } = useWaypointStore();

  useEffect(() => {
    if (!map) return;

    const handleClick = (e: MapMouseEvent) => {
      const { lng, lat } = e.lngLat;
      addWaypoint({
        location: { type: 'Point', coordinates: [lng, lat] },
        isSnapToRoad: true,
      });
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [map, addWaypoint]);

  return null;
}
