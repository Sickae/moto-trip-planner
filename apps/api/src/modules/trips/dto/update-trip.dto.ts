import {
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { RoutingMode, TripStatus } from '@moto/types';

export class UpdateTripDto {
  @ApiPropertyOptional({ description: 'Trip title', maxLength: 100 })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  title?: string;

  @ApiPropertyOptional({ description: 'Trip description', maxLength: 1000 })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional({ enum: RoutingMode })
  @IsEnum(RoutingMode)
  @IsOptional()
  routingMode?: RoutingMode;

  @ApiPropertyOptional({ description: 'Bike profile ID' })
  @IsString()
  @IsOptional()
  bikeProfileId?: string;

  @ApiPropertyOptional({ description: 'Tags for categorizing the trip', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({ enum: TripStatus, description: 'Trip status' })
  @IsEnum(TripStatus)
  @IsOptional()
  status?: TripStatus;
}
