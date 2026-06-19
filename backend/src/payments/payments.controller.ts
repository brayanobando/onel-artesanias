import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
  Headers,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('initiate')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Iniciar proceso de pago' })
  @ApiResponse({ status: 201, description: 'Sesión de pago creada' })
  initiate(@Body() dto: InitiatePaymentDto, @CurrentUser() user: any) {
    return this.paymentsService.initiatePayment(dto, user.id);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Webhook de Wompi (público)' })
  @ApiResponse({ status: 200, description: 'Webhook procesado' })
  webhook(
    @Body() payload: any,
    @Headers('x-event-checksum') signature: string,
  ) {
    return this.paymentsService.handleWebhook(payload, signature);
  }

  @UseGuards(JwtAuthGuard)
  @Get('order/:orderId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener pago de una orden' })
  @ApiResponse({ status: 200, description: 'Detalle del pago' })
  @ApiResponse({ status: 404, description: 'Pago no encontrado' })
  getByOrder(
    @Param('orderId', ParseUUIDPipe) orderId: string,
    @CurrentUser() user: any,
  ) {
    return this.paymentsService.getPaymentByOrder(orderId, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/mock-approve')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Aprobar pago en modo desarrollo (mock)' })
  @ApiResponse({ status: 200, description: 'Pago aprobado en modo mock' })
  mockApprove(@Param('id', ParseUUIDPipe) id: string) {
    return this.paymentsService.mockProcess(id);
  }
}
