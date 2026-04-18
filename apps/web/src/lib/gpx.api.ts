import type { Trip } from '@moto/types';
import { apiRequest } from './api-client';

export function importGpx(
  token: string,
  tripId: string,
  gpxContent: string,
): Promise<Trip> {
  return apiRequest<Trip>(`/api/trips/${tripId}/gpx/import`, {
    method: 'POST',
    body: JSON.stringify({ gpx: gpxContent }),
    token,
  });
}

export async function exportGpx(token: string, tripId: string): Promise<string> {
  const API_BASE = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3001';
  const res = await fetch(`${API_BASE}/api/trips/${tripId}/gpx/export`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(body.message ?? 'GPX export failed');
  }

  return res.text();
}
