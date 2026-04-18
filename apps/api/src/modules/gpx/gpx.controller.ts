import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Res,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiParam,
} from '@nestjs/swagger';
import type { FastifyReply } from 'fastify';
import { ClerkGuard } from '../auth/clerk.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/auth.types';
import { GpxService } from './gpx.service';
import { ImportGpxDto } from './dto/import-gpx.dto';

@ApiTags('GPX')
@ApiBearerAuth()
@UseGuards(ClerkGuard)
@Controller('trips/:id/gpx')
export class GpxController {
  constructor(private readonly gpxService: GpxService) {}

  @Post('import')
  @ApiOperation({ summary: 'Import a GPX file into a trip' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid', description: 'Trip ID' })
  @ApiResponse({ status: 201, description: 'GPX imported successfully' })
  @ApiResponse({ status: 400, description: 'Invalid GPX content' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async importGpx(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ImportGpxDto,
  ) {
    return this.gpxService.importGpx(id, user.externalId, dto);
  }

  @Get('export')
  @ApiOperation({ summary: 'Export the trip route as GPX' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid', description: 'Trip ID' })
  @ApiResponse({ status: 200, description: 'GPX file content' })
  @ApiResponse({ status: 400, description: 'No computed route exists' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async exportGpx(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() reply: FastifyReply,
  ) {
    const { gpxContent, filename } = await this.gpxService.exportGpx(
      id,
      user.externalId,
    );

    await reply
      .header('Content-Type', 'application/gpx+xml')
      .header('Content-Disposition', `attachment; filename="${filename}"`)
      .send(gpxContent);
  }
}
