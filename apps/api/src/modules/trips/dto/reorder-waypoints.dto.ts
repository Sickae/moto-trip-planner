import { IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ReorderWaypointsDto {
  @ApiProperty({
    description: 'Waypoint IDs in the desired order',
    type: [String],
  })
  @IsArray()
  @IsUUID('4', { each: true })
  orderedIds!: string[];
}
