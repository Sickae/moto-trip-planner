import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiParam,
} from '@nestjs/swagger';
import { ClerkGuard } from '../auth/clerk.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/auth.types';
import { TripsService } from './trips.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateTripDto } from './dto/update-trip.dto';
import { AddWaypointDto } from './dto/add-waypoint.dto';
import { ReorderWaypointsDto } from './dto/reorder-waypoints.dto';
import { serializeWaypoint, serializeWaypoints } from './trips.mapper';

@ApiTags('Trips')
@ApiBearerAuth()
@UseGuards(ClerkGuard)
@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new trip' })
  @ApiResponse({ status: 201, description: 'Trip created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTripDto,
  ) {
    return this.tripsService.create(user.externalId, dto, user.email);
  }

  @Get()
  @ApiOperation({ summary: 'List all trips for the authenticated user' })
  @ApiResponse({ status: 200, description: 'Trips retrieved successfully' })
  async findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.tripsService.findAll(user.externalId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a trip by ID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Trip retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.tripsService.findOne(id, user.externalId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a trip' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Trip updated successfully' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateTripDto,
  ) {
    return this.tripsService.update(id, user.externalId, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a trip' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Trip deleted successfully' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.tripsService.remove(id, user.externalId);
  }

  @Delete(':id/waypoints')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove all waypoints from a trip' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'All waypoints removed' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async clearWaypoints(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.tripsService.clearWaypoints(id, user.externalId);
  }

  @Post(':id/waypoints')
  @ApiOperation({ summary: 'Add a waypoint to a trip' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 201, description: 'Waypoint added successfully' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async addWaypoint(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AddWaypointDto,
  ) {
    const entity = await this.tripsService.addWaypoint(id, user.externalId, dto);
    return serializeWaypoint(entity);
  }

  @Delete(':id/waypoints/:waypointId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a waypoint from a trip' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'waypointId', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Waypoint removed successfully' })
  @ApiResponse({ status: 404, description: 'Trip or waypoint not found' })
  async removeWaypoint(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('waypointId', ParseUUIDPipe) waypointId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.tripsService.removeWaypoint(id, waypointId, user.externalId);
  }

  @Patch(':id/waypoints/reorder')
  @ApiOperation({ summary: 'Reorder waypoints in a trip' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Waypoints reordered successfully' })
  @ApiResponse({ status: 400, description: 'Invalid waypoint IDs' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async reorderWaypoints(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ReorderWaypointsDto,
  ) {
    const entities = await this.tripsService.reorderWaypoints(id, user.externalId, dto);
    return serializeWaypoints(entities);
  }

  @Post(':id/compute-route')
  @ApiOperation({ summary: 'Compute a motorcycle-optimized route for the trip' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 201, description: 'Route computed successfully' })
  @ApiResponse({ status: 400, description: 'Insufficient waypoints (need >= 2)' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  @ApiResponse({ status: 503, description: 'Routing service unavailable' })
  async computeRoute(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.tripsService.computeRoute(id, user.externalId);
  }
}
