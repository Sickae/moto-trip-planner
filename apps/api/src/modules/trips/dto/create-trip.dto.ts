import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsArray,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RoutingMode } from '@moto/types';

export class CreateTripDto {
  @ApiProperty({ description: 'Trip title', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title!: string;

  @ApiPropertyOptional({ description: 'Trip description', maxLength: 1000 })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  description?: string;

  @ApiProperty({ enum: RoutingMode, default: RoutingMode.ON_ROAD })
  @IsEnum(RoutingMode)
  routingMode: RoutingMode = RoutingMode.ON_ROAD;

  @ApiPropertyOptional({ description: 'Bike profile ID' })
  @IsString()
  @IsOptional()
  bikeProfileId?: string;

  @ApiPropertyOptional({ description: 'Tags for categorizing the trip', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}
