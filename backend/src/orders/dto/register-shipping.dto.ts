import { IsString, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterShippingDto {
  @ApiProperty({ example: 'Servientrega' })
  @IsString()
  carrier: string;

  @ApiProperty({ example: 'SRV-123456789' })
  @IsString()
  trackingNumber: string;

  @ApiProperty({ example: '2026-05-30', required: false })
  @IsOptional()
  @IsDateString()
  estimatedDelivery?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
