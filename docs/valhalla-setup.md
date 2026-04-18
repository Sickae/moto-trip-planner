# Valhalla Routing Engine — Setup Guide

Valhalla is the on-road routing engine for Moto. It needs OSM tile data to function.

## Local Development Setup

### 1. Download OSM data for your region

Get a `.pbf` file from [Geofabrik](https://download.geofabrik.de/):

```bash
# Example: download a small region for development
curl -L https://download.geofabrik.de/europe/andorra-latest.osm.pbf \
  -o docker/valhalla-tiles/region.pbf
```

For a larger region (e.g., Alps for testing):
```bash
curl -L https://download.geofabrik.de/europe/alps-latest.osm.pbf \
  -o docker/valhalla-tiles/region.pbf
```

### 2. Build tiles

```bash
docker run --rm \
  -v $(pwd)/docker/valhalla-tiles:/custom_files \
  ghcr.io/gis-ops/docker-valhalla/valhalla:latest \
  valhalla_build_tiles -c /custom_files/valhalla.json /custom_files/region.pbf
```

### 3. Start Valhalla with built tiles

```bash
docker-compose -f docker/docker-compose.dev.yml up valhalla
```

## Moto-Optimized Routing Profile

Valhalla supports custom costing models. Our motorcycle profile:

- **Penalizes:** motorways, toll roads, low-clearance bridges
- **Rewards:** roads with curvature, scenic classification
- **Uses:** `motorcycle` costing in Valhalla (if available) or custom `auto` costing with tuned weights

The routing service will POST to Valhalla with these parameters automatically.

## API Reference

Valhalla runs on port `8002`. Test it:

```bash
curl http://localhost:8002/route \
  -d '{"locations":[{"lon":1.5,"lat":42.5},{"lon":1.6,"lat":42.6}],"costing":"motorcycle","directions_options":{"units":"km"}}'
```

## Elevation Data

For elevation profiles, Valhalla can use SRTM or other DEM datasets.
Configure by setting `build_elevation: 'true'` in the Docker environment and providing `.hgt` files.
