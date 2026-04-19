'use client';

import { useEffect } from 'react';
import maplibregl from 'maplibre-gl';
import { useMapStore } from '@/store/map.store';
import { useRouteStore } from '@/store/route.store';

const SOURCE_ID = 'moto-route';
const LAYER_ID = 'moto-route-line';

const EMPTY_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

export function RouteLayer() {
  const { map } = useMapStore();
  const { activeRoute } = useRouteStore();

  // Set up the source and layer once when the map loads, then keep them alive.
  useEffect(() => {
    if (!map) return;

    const setup = () => {
      if (!map.getSource(SOURCE_ID)) {
        map.addSource(SOURCE_ID, { type: 'geojson', data: EMPTY_GEOJSON });
      }
      if (!map.getLayer(LAYER_ID)) {
        map.addLayer({
          id: LAYER_ID,
          type: 'line',
          source: SOURCE_ID,
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': '#f97316',
            'line-width': 4,
            'line-opacity': 0.9,
          },
        });
      }
    };

    if (map.loaded()) {
      setup();
    } else {
      map.on('load', setup);
    }

    return () => {
      if (!map) return;
      if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
    };
  }, [map]);

  // Update source data whenever activeRoute changes — no layer teardown needed.
  useEffect(() => {
    if (!map) return;

    const update = () => {
      const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource | undefined;
      if (!source) return;

      if (!activeRoute) {
        source.setData(EMPTY_GEOJSON);
        return;
      }

      source.setData({
        type: 'Feature',
        properties: {},
        geometry: activeRoute.geometry,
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
      update();
    } else {
      map.on('load', update);
    }
  }, [map, activeRoute]);

  return null;
}
