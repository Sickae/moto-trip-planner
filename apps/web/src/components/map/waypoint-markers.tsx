'use client';

import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { useMapStore } from '@/store/map.store';
import { useWaypointStore } from '@/store/waypoint.store';

export function WaypointMarkers() {
  const { map } = useMapStore();
  const { waypoints, removeWaypoint } = useWaypointStore();
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!map) return;

    // Remove existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add new markers
    waypoints.forEach((wp, index) => {
      const isStart = index === 0;
      const isEnd = index === waypoints.length - 1 && waypoints.length > 1;

      const el = document.createElement('div');
      el.style.width = '24px';
      el.style.height = '24px';
      el.style.borderRadius = '50%';
      el.style.border = '2px solid white';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.justifyContent = 'center';
      el.style.fontSize = '11px';
      el.style.fontWeight = '700';
      el.style.color = 'white';
      el.style.cursor = 'pointer';
      el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.4)';
      el.style.backgroundColor = isStart
        ? '#22c55e'
        : isEnd
          ? '#ef4444'
          : '#f97316';
      el.textContent = isStart ? 'S' : isEnd ? 'E' : String(index);

      el.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        removeWaypoint(wp.id);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([wp.location.coordinates[0], wp.location.coordinates[1]])
        .addTo(map);

      markersRef.current.push(marker);
    });

    return () => {
      markersRef.current.forEach((m) => m.remove());
    };
  }, [map, waypoints, removeWaypoint]);

  return null;
}
