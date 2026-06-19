import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async initiatePayment(dto: InitiatePaymentDto, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { payment: true },
    });

    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('No puedes pagar esta orden');
    }

    if (order.status !== 'PENDIENTE') {
      throw new BadRequestException('La orden ya fue procesada o cancelada');
    }

    const wompiKey = this.configService.get<string>('WOMPI_PRIVATE_KEY');

    if (wompiKey && dto.method === 'WOMPI') {
      return this.initiateWompiPayment(order, wompiKey);
    }

    return this.initiateMockPayment(order, dto.method);
  }

  private async initiateWompiPayment(order: any, privateKey: string) {
    const publicKey = this.configService.get<string>('WOMPI_PUBLIC_KEY', '');
    const integritySecret = this.configService.get<string>('WOMPI_INTEGRITY_SECRET', '');

    const amountInCents = Math.round(Number(order.total) * 100);
    const reference = order.orderNumber;
    const currency = 'COP';

    // Generate integrity hash
    const integrityString = `${reference}${amountInCents}${currency}${integritySecret}`;
    const signature = crypto.createHash('sha256').update(integrityString).digest('hex');

    const redirectUrl = this.configService.get(
      'WOMPI_REDIRECT_URL',
      'http://localhost:3000/orders/confirmation',
    );

    try {
      // Update payment method in DB
      await this.prisma.payment.update({
        where: { orderId: order.id },
        data: { method: 'WOMPI' },
      });

      return {
        provider: 'WOMPI',
        checkoutUrl: `https://checkout.wompi.co/p/?public-key=${publicKey}&currency=${currency}&amount-in-cents=${amountInCents}&reference=${reference}&signature:integrity=${signature}&redirect-url=${encodeURIComponent(redirectUrl)}`,
        reference,
        amountInCents,
        currency,
      };
    } catch {
      throw new BadRequestException('Error al iniciar pago con Wompi');
    }
  }

  private async initiateMockPayment(order: any, method: string) {
    const transactionId = `MOCK-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    try {
      const payment = await this.prisma.payment.update({
        where: { orderId: order.id },
        data: {
          method: method as any,
          transactionId,
          gatewayResponse: {
            provider: 'MOCK',
            message: 'Pago simulado pendiente de aprobación manual',
            transactionId,
          },
        },
      });

      return {
        provider: 'MOCK',
        paymentId: payment.id,
        transactionId,
        amount: order.total,
        currency: 'COP',
        status: 'PENDIENTE',
        message: 'Pago mock creado. Use POST /payments/:id/mock-approve para aprobar.',
      };
    } catch {
      throw new BadRequestException('Error al crear pago simulado');
    }
  }

  async handleWebhook(payload: any, signature: string) {
    const integritySecret = this.configService.get<string>('WOMPI_EVENTS_SECRET', '');

    if (integritySecret) {
      // Verify Wompi webhook signature
      const expectedSig = crypto
        .createHash('sha256')
        .update(JSON.stringify(payload.data) + payload.timestamp + integritySecret)
        .digest('hex');

      if (expectedSig !== signature) {
        this.logger.warn('Webhook signature mismatch');
        throw new BadRequestException('Firma del webhook inválida');
      }
    }

    const event = payload.event;
    const transaction = payload.data?.transaction;

    if (!transaction) {
      return { received: true };
    }

    const reference = transaction.reference;
    const status = transaction.status; // APPROVED, DECLINED, VOIDED, ERROR

    const order = await this.prisma.order.findUnique({ where: { orderNumber: reference } });
    if (!order) {
      this.logger.warn(`Webhook: order not found for reference ${reference}`);
      return { received: true };
    }

    let paymentStatus: string;
    let orderStatus: string;

    switch (status) {
      case 'APPROVED':
        paymentStatus = 'APROBADO';
        orderStatus = 'CONFIRMADO';
        break;
      case 'DECLINED':
      case 'ERROR':
        paymentStatus = 'RECHAZADO';
        orderStatus = 'CANCELADO';
        break;
      case 'VOIDED':
        paymentStatus = 'REEMBOLSADO';
        orderStatus = 'CANCELADO';
        break;
      default:
        paymentStatus = 'PENDIENTE';
        orderStatus = order.status;
    }

    await this.prisma.$transaction([
      this.prisma.payment.update({
        where: { orderId: order.id },
        data: {
          status: paymentStatus as any,
          transactionId: transaction.id,
          gatewayResponse: transaction,
          paidAt: status === 'APPROVED' ? new Date() : null,
        },
      }),
      this.prisma.order.update({
        where: { id: order.id },
        data: { status: orderStatus as any },
      }),
    ]);

    this.logger.log(`Webhook processed: order ${reference} → ${orderStatus}`);
    return { received: true };
  }

  async getPaymentByOrder(orderId: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { userId: true },
    });

    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }

    // Admin can see any payment, users can only see their own
    const requestingUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (requestingUser?.role !== 'ADMIN' && order.userId !== userId) {
      throw new ForbiddenException('No tienes acceso a este pago');
    }

    const payment = await this.prisma.payment.findUnique({ where: { orderId } });
    if (!payment) {
      throw new NotFoundException('Pago no encontrado');
    }

    return payment;
  }

  async mockProcess(paymentId: string) {
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    if (nodeEnv === 'production') {
      throw new ForbiddenException('Mock approval no está disponible en producción');
    }

    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { order: true },
    });

    if (!payment) {
      throw new NotFoundException('Pago no encontrado');
    }

    if (payment.status !== 'PENDIENTE') {
      throw new BadRequestException('El pago ya fue procesado');
    }

    try {
      await this.prisma.$transaction([
        this.prisma.payment.update({
          where: { id: paymentId },
          data: {
            status: 'APROBADO',
            paidAt: new Date(),
            gatewayResponse: {
              provider: 'MOCK',
              message: 'Pago aprobado manualmente en modo desarrollo',
              approvedAt: new Date().toISOString(),
            },
          },
        }),
        this.prisma.order.update({
          where: { id: payment.orderId },
          data: { status: 'CONFIRMADO' },
        }),
      ]);

      return { message: 'Pago aprobado exitosamente (modo mock)', paymentId };
    } catch {
      throw new BadRequestException('Error al aprobar pago mock');
    }
  }
}
