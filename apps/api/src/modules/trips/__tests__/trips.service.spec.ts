import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { TripsService } from '../trips.service';
import { TripsRepository } from '../trips.repository';
import { WaypointEntity } from '../../../database/entities/waypoint.entity';
import { RouteEntity } from '../../../database/entities/route.entity';
import { UsersService } from '../../users/users.service';
import { RoutingService } from '../../routing/routing.service';
import { RoutingMode, TripStatus } from '@moto/types';

const mockUser = { id: 'user-uuid', externalId: 'clerk_user_1', email: 'test@example.com' };

const mockTrip = {
  id: 'trip-uuid',
  userId: 'user-uuid',
  title: 'Alpine Run',
  routingMode: RoutingMode.ON_ROAD,
  status: TripStatus.DRAFT,
  waypoints: [],
  isPublic: false,
  tags: [],
  setTagsArray: jest.fn(),
};

const mockWaypoint = (id: string, position: number) => ({
  id,
  tripId: 'trip-uuid',
  position,
  longitude: 11.5 + position * 0.1,
  latitude: 47.0 + position * 0.1,
});

describe('TripsService', () => {
  let service: TripsService;
  let tripsRepo: jest.Mocked<TripsRepository>;
  let waypointRepo: { create: jest.Mock; save: jest.Mock; remove: jest.Mock };
  let usersService: jest.Mocked<UsersService>;

  beforeEach(async () => {
    tripsRepo = {
      findByUser: jest.fn(),
      findById: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<TripsRepository>;

    waypointRepo = { create: jest.fn(), save: jest.fn(), remove: jest.fn() };

    usersService = {
      findOrCreate: jest.fn().mockResolvedValue(mockUser),
      findByExternalId: jest.fn().mockResolvedValue(mockUser),
      findById: jest.fn(),
    } as unknown as jest.Mocked<UsersService>;

    const routingService = {
      computeRoute: jest.fn().mockResolvedValue({
        geometry: { type: 'LineString', coordinates: [[11.5, 47.0, 0], [12.0, 47.5, 100]] },
        bbox: { minLon: 11.5, minLat: 47.0, maxLon: 12.0, maxLat: 47.5 },
        distanceMeters: 80000,
        estimatedDurationSeconds: 3600,
        legs: [],
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TripsService,
        { provide: TripsRepository, useValue: tripsRepo },
        { provide: getRepositoryToken(WaypointEntity), useValue: waypointRepo },
        { provide: getRepositoryToken(RouteEntity), useValue: { create: jest.fn(), save: jest.fn() } },
        { provide: UsersService, useValue: usersService },
        { provide: RoutingService, useValue: routingService },
      ],
    }).compile();

    service = module.get(TripsService);
  });

  describe('create', () => {
    it('creates a trip and returns it with empty waypoints', async () => {
      tripsRepo.save.mockResolvedValue({ ...mockTrip, id: 'new-uuid' } as unknown as any);

      const result = await service.create('clerk_user_1', {
        title: 'Alpine Run',
        routingMode: RoutingMode.ON_ROAD,
      });

      expect(usersService.findOrCreate).toHaveBeenCalledWith('clerk_user_1', undefined);
      expect(result.waypoints).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('throws NotFoundException when trip does not exist', async () => {
      tripsRepo.findById.mockResolvedValue(null);

      await expect(service.findOne('missing-uuid', 'clerk_user_1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws NotFoundException when user does not own the trip', async () => {
      tripsRepo.findById.mockResolvedValue({ ...mockTrip, userId: 'other-user' } as unknown as any);
      usersService.findByExternalId.mockResolvedValue({ ...mockUser, id: 'user-uuid' } as unknown as any);

      await expect(service.findOne('trip-uuid', 'clerk_user_1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('returns the trip when found and user is the owner', async () => {
      tripsRepo.findById.mockResolvedValue(mockTrip as unknown as any);

      const result = await service.findOne('trip-uuid', 'clerk_user_1');
      expect(result.id).toBe('trip-uuid');
    });
  });

  describe('addWaypoint', () => {
    it('appends a waypoint at the end', async () => {
      const tripWithWaypoints = {
        ...mockTrip,
        waypoints: [mockWaypoint('wp-0', 0)],
      };
      tripsRepo.findById.mockResolvedValue(tripWithWaypoints as unknown as any);

      const newWp = { ...mockWaypoint('wp-1', 1) };
      waypointRepo.create.mockReturnValue(newWp);
      waypointRepo.save.mockResolvedValue(newWp);

      const result = await service.addWaypoint('trip-uuid', 'clerk_user_1', {
        longitude: 11.6,
        latitude: 47.1,
      });

      expect(result.position).toBe(1);
    });
  });

  describe('reorderWaypoints', () => {
    it('throws BadRequestException when ID count does not match', async () => {
      const tripWithWaypoints = {
        ...mockTrip,
        waypoints: [mockWaypoint('wp-0', 0), mockWaypoint('wp-1', 1)],
      };
      tripsRepo.findById.mockResolvedValue(tripWithWaypoints as unknown as any);

      await expect(
        service.reorderWaypoints('trip-uuid', 'clerk_user_1', { orderedIds: ['wp-0'] }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('computeRoute', () => {
    it('throws BadRequestException when fewer than 2 waypoints', async () => {
      const tripWithOneWp = { ...mockTrip, waypoints: [mockWaypoint('wp-0', 0)] };
      tripsRepo.findById.mockResolvedValue(tripWithOneWp as unknown as any);

      await expect(service.computeRoute('trip-uuid', 'clerk_user_1')).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
