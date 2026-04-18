import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import axios from 'axios';
import { ValhallaAdapter } from '../valhalla.adapter';
import { RoutingMode } from '@moto/types';
import {
  MOTO_USE_HIGHWAYS,
  MOTO_USE_TOLLS,
  MOTO_USE_TRAILS,
  VALHALLA_MOTO_COSTING,
} from '../../routing.constants';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const MOCK_WAYPOINTS = [
  { longitude: 11.5, latitude: 47.1 },
  { longitude: 12.0, latitude: 47.5 },
];

const MOCK_VALHALLA_RESPONSE = {
  trip: {
    legs: [
      {
        shape: {
          type: 'LineString',
          coordinates: [
            [11.5, 47.1, 0],
            [11.7, 47.3, 100],
            [12.0, 47.5, 50],
          ],
        },
        summary: { length: 62.4, time: 3540 },
      },
    ],
    summary: { length: 62.4, time: 3540 },
    status_message: 'Found route between points',
  },
};

describe('ValhallaAdapter', () => {
  let adapter: ValhallaAdapter;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ValhallaAdapter,
        {
          provide: ConfigService,
          useValue: { get: () => 'http://localhost:8002' },
        },
      ],
    }).compile();

    adapter = module.get(ValhallaAdapter);
    jest.clearAllMocks();
  });

  it('sends moto-specific costing options to Valhalla', async () => {
    mockedAxios.post = jest.fn().mockResolvedValue({ data: MOCK_VALHALLA_RESPONSE });

    await adapter.route({ waypoints: MOCK_WAYPOINTS, mode: RoutingMode.ON_ROAD });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost:8002/route',
      expect.objectContaining({
        costing: VALHALLA_MOTO_COSTING,
        costing_options: {
          motorcycle: {
            use_highways: MOTO_USE_HIGHWAYS,
            use_tolls: MOTO_USE_TOLLS,
            use_trails: MOTO_USE_TRAILS,
          },
        },
        shape_format: 'geojson',
      }),
      expect.any(Object),
    );
  });

  it('maps Valhalla response to RouteResult correctly', async () => {
    mockedAxios.post = jest.fn().mockResolvedValue({ data: MOCK_VALHALLA_RESPONSE });

    const result = await adapter.route({ waypoints: MOCK_WAYPOINTS, mode: RoutingMode.ON_ROAD });

    expect(result.distanceMeters).toBe(62400); // 62.4km * 1000
    expect(result.estimatedDurationSeconds).toBe(3540);
    expect(result.geometry.type).toBe('LineString');
    expect(result.geometry.coordinates).toHaveLength(3);
    expect(result.bbox).toHaveProperty('minLon');
    expect(result.bbox).toHaveProperty('maxLat');
  });

  it('throws ServiceUnavailableException when Valhalla is unreachable', async () => {
    const networkError = new Error('connect ECONNREFUSED');
    (networkError as NodeJS.ErrnoException).code = 'ECONNREFUSED';
    mockedAxios.post = jest.fn().mockRejectedValue(networkError);

    await expect(
      adapter.route({ waypoints: MOCK_WAYPOINTS, mode: RoutingMode.ON_ROAD }),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('sends locations in correct lon/lat order', async () => {
    mockedAxios.post = jest.fn().mockResolvedValue({ data: MOCK_VALHALLA_RESPONSE });

    await adapter.route({ waypoints: MOCK_WAYPOINTS, mode: RoutingMode.ON_ROAD });

    const call = (mockedAxios.post as jest.Mock).mock.calls[0]!;
    const payload = call[1] as { locations: Array<{ lon: number; lat: number }> };

    expect(payload.locations[0]).toEqual({ lon: 11.5, lat: 47.1 });
    expect(payload.locations[1]).toEqual({ lon: 12.0, lat: 47.5 });
  });
});
