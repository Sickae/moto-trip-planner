import type { Trip, CreateTripInput, Waypoint, Route } from '@moto/types';
import { apiRequest } from './api-client';

export function createTrip(token: string, dto: CreateTripInput): Promise<Trip> {
  return apiRequest<Trip>('/api/trips', {
    method: 'POST',
    body: JSON.stringify(dto),
    token,
  });
}

export function getTrips(token: string): Promise<Trip[]> {
  return apiRequest<Trip[]>('/api/trips', { token });
}

export function getTrip(token: string, id: string): Promise<Trip> {
  return apiRequest<Trip>(`/api/trips/${id}`, { token });
}

export function updateTrip(
  token: string,
  id: string,
  dto: Partial<CreateTripInput>,
): Promise<Trip> {
  return apiRequest<Trip>(`/api/trips/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
    token,
  });
}

export function deleteTrip(token: string, id: string): Promise<void> {
  return apiRequest<void>(`/api/trips/${id}`, {
    method: 'DELETE',
    token,
  });
}

export interface AddWaypointDto {
  longitude: number;
  latitude: number;
  label?: string;
  notes?: string;
  isSnapToRoad?: boolean;
}

export function clearWaypoints(token: string, tripId: string): Promise<void> {
  return apiRequest<void>(`/api/trips/${tripId}/waypoints`, {
    method: 'DELETE',
    token,
  });
}

export function addWaypoint(
  token: string,
  tripId: string,
  dto: AddWaypointDto,
): Promise<Waypoint> {
  return apiRequest<Waypoint>(`/api/trips/${tripId}/waypoints`, {
    method: 'POST',
    body: JSON.stringify(dto),
    token,
  });
}

export function removeWaypoint(
  token: string,
  tripId: string,
  waypointId: string,
): Promise<void> {
  return apiRequest<void>(`/api/trips/${tripId}/waypoints/${waypointId}`, {
    method: 'DELETE',
    token,
  });
}

export function reorderWaypoints(
  token: string,
  tripId: string,
  orderedIds: string[],
): Promise<Waypoint[]> {
  return apiRequest<Waypoint[]>(`/api/trips/${tripId}/waypoints/reorder`, {
    method: 'PATCH',
    body: JSON.stringify({ orderedIds }),
    token,
  });
}

export function computeRoute(token: string, tripId: string): Promise<Route> {
  return apiRequest<Route>(`/api/trips/${tripId}/compute-route`, {
    method: 'POST',
    token,
  });
}

export function getRoute(token: string, routeId: string): Promise<Route> {
  return apiRequest<Route>(`/api/routes/${routeId}`, { token });
}
