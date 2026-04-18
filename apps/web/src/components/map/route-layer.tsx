'use client';

import { useEffect } from 'react';
import maplibregl from 'maplibre-gl';
import { useMapStore } from '@/store/map.store';
import { useRouteStore } from '@/store/route.store';

const SOURCE_ID = 'moto-route';
const LAYER_ID = 'moto-route-line';

export function RouteLayer() {
  const { map } = useMapStore();
  const { activeRoute } = useRouteStore();

  useEffect(() => {
    if (!map) return;

    const updateRoute = () => {
      // Remove existing source/layer
      if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);

      if (!activeRoute) return;

      map.addSource(SOURCE_ID, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: activeRoute.geometry,
        },
      });

      map.addLayer({
        id: LAYER_ID,
        type: 'line',
        source: SOURCE_ID,
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': '#f97316',
          'line-width': 4,
          'line-opacity': 0.9,
        },
      });

      // Fit map to route bounds
      const coords = activeRoute.geometry.coordinates;
      if (coords.length > 0) {
        const firstCoord = coords[0]!;
        const bounds = coords.reduce(
          (b, coord) => b.extend([coord[0], coord[1]] as [number, number]),
          new maplibregl.LngLatBounds(
            [firstCoord[0], firstCoord[1]],
            [firstCoord[0], firstCoord[1]],
          ),
        );
        map.fitBounds(bounds, { padding: 80, maxZoom: 14 });
      }
    };

    if (map.loaded()) {
      updateRoute();
    } else {
      map.on('load', updateRoute);
    }

    return () => {
      if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
    };
  }, [map, activeRoute]);

  return null;
}
