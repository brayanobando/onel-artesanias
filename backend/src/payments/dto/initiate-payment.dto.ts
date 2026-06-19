import { IsUUID, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum PaymentMethod {
  WOMPI = 'WOMPI',
  MOCK = 'MOCK',
}

export class InitiatePaymentDto {
  @ApiProperty({ example: 'uuid-de-la-orden' })
  @IsUUID()
  orderId: string;

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.MOCK })
  @IsEnum(PaymentMethod, { message: 'Método de pago inválido' })
  method: PaymentMethod;
}
