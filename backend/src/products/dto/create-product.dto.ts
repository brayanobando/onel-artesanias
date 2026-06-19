import {
  IsString,
  IsNumber,
  IsInt,
  IsPositive,
  IsArray,
  IsOptional,
  IsUUID,
  MinLength,
  MaxLength,
  Min,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Mochila Wayuu Tradicional' })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  name: string;

  @ApiProperty({ example: 'Hermosa mochila tejida a mano por artesanas Wayuu...' })
  @IsString()
  @MinLength(10)
  description: string;

  @ApiProperty({ example: 85000, description: 'Precio en pesos colombianos' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive({ message: 'El precio debe ser mayor a 0' })
  @Type(() => Number)
  price: number;

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(0)
  @Type(() => Number)
  stock: number;

  @ApiProperty({ example: 'uuid-de-categoria' })
  @IsUUID()
  categoryId: string;

  @ApiPropertyOptional({ example: ['Algodón', 'Lana natural'], isArray: true })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  materials?: string[];

  @ApiPropertyOptional({ example: 'Tejido a mano en telar' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  technique?: string;

  @ApiPropertyOptional({ example: 'Puerto Caicedo, Putumayo' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  origin?: string;

  @ApiPropertyOptional({ example: ['https://cdn.example.com/img1.jpg'], isArray: true })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];
}
