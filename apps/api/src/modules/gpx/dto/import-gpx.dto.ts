import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ImportGpxDto {
  @ApiProperty({ description: 'Raw GPX XML content' })
  @IsString()
  gpxContent!: string;

  @ApiPropertyOptional({ description: 'Original filename', maxLength: 255 })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  filename?: string;
}
