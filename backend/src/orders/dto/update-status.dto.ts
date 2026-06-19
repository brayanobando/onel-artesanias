import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum OrderStatus {
  PENDIENTE = 'PENDIENTE',
  CONFIRMADO = 'CONFIRMADO',
  PREPARANDO = 'PREPARANDO',
  ENVIADO = 'ENVIADO',
  ENTREGADO = 'ENTREGADO',
  CANCELADO = 'CANCELADO',
}

export class UpdateStatusDto {
  @ApiProperty({ enum: OrderStatus, example: OrderStatus.CONFIRMADO })
  @IsEnum(OrderStatus, { message: 'Estado de orden inválido' })
  status: OrderStatus;
}
