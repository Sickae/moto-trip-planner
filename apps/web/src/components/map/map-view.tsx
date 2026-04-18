'use client';

import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { useMapStore } from '@/store/map.store';
import { WaypointMarkers } from './waypoint-markers';
import { RouteLayer } from './route-layer';
import { ClickToAddWaypoint } from './click-to-add-waypoint';

const MAP_STYLE = `https://api.maptiler.com/maps/outdoor-v2/style.json?key=${process.env['NEXT_PUBLIC_MAPTILER_KEY'] ?? 'placeholder'}`;

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { setMap, viewport } = useMapStore();

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: viewport.center,
      zoom: viewport.zoom,
      bearing: viewport.bearing,
      pitch: viewport.pitch,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-right',
    );

    map.on('load', () => {
      setMap(map);
    });

    return () => {
      setMap(null);
      map.remove();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="absolute inset-0" />
      <WaypointMarkers />
      <RouteLayer />
      <ClickToAddWaypoint />
    </div>
  );
}
