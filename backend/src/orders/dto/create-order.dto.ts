import {
  IsArray,
  IsUUID,
  IsInt,
  IsPositive,
  IsOptional,
  IsString,
  ValidateNested,
  ArrayMinSize,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OrderItemDto {
  @ApiProperty({ example: 'uuid-del-producto' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @IsPositive({ message: 'La cantidad debe ser mayor a 0' })
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ type: [OrderItemDto], description: 'Productos del pedido' })
  @IsArray()
  @ArrayMinSize(1, { message: 'Debe agregar al menos un producto' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiPropertyOptional({ example: 'uuid-de-direccion' })
  @IsOptional()
  @IsUUID()
  addressId?: string;

  @ApiPropertyOptional({ example: 'Por favor envolver para regalo' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
