import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { RegisterShippingDto } from './dto/register-shipping.dto';

function generateOrderNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ONEL-${year}${month}${day}-${random}`;
}

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOrderDto, userId: string) {
    // Validate all products exist and have sufficient stock
    const productIds = dto.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('Uno o más productos no están disponibles');
    }

    // Build items with prices and check stock
    const itemsWithPrices = dto.items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!;
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Stock insuficiente para "${product.name}". Disponible: ${product.stock}`,
        );
      }
      const unitPrice = Number(product.price);
      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        subtotal: unitPrice * item.quantity,
      };
    });

    const subtotal = itemsWithPrices.reduce((sum, i) => sum + i.subtotal, 0);
    const shippingCost = 0; // Free shipping for now
    const total = subtotal + shippingCost;

    // Ensure unique order number
    let orderNumber: string;
    let attempts = 0;
    do {
      orderNumber = generateOrderNumber();
      const existing = await this.prisma.order.findUnique({ where: { orderNumber } });
      if (!existing) break;
      attempts++;
    } while (attempts < 5);

    // Create order with items and initial payment record in a transaction
    try {
      const order = await this.prisma.$transaction(async (tx) => {
        // Decrement stock for each product
        for (const item of itemsWithPrices) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }

        // Create the order
        const newOrder = await tx.order.create({
          data: {
            orderNumber,
            userId,
            addressId: dto.addressId,
            notes: dto.notes,
            subtotal,
            shippingCost,
            total,
            status: 'PENDIENTE',
            items: {
              create: itemsWithPrices.map((i) => ({
                productId: i.productId,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                subtotal: i.subtotal,
              })),
            },
            payment: {
              create: {
                method: 'MOCK',
                status: 'PENDIENTE',
                amount: total,
                currency: 'COP',
              },
            },
          },
          include: {
            items: {
              include: {
                product: { select: { id: true, name: true, images: true, slug: true } },
              },
            },
            payment: true,
            address: true,
          },
        });

        return newOrder;
      });

      return order;
    } catch (error: any) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException('Error al crear la orden');
    }
  }

  async findAll(
    query: { page?: number; limit?: number; status?: string },
    user: { id: string; role: string },
  ) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(50, Math.max(1, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (user.role === 'CLIENTE') {
      where.userId = user.id;
    } else if (user.role === 'ARTESANO') {
      // Artesano sees orders that contain their products
      where.items = { some: { product: { artesanoId: user.id } } };
    }
    // ADMIN sees all

    if (query.status) {
      where.status = query.status;
    }

    try {
      const [data, total] = await Promise.all([
        this.prisma.order.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
            items: {
              include: {
                product: { select: { id: true, name: true, images: true, slug: true } },
              },
            },
            payment: { select: { id: true, status: true, method: true, amount: true } },
          },
        }),
        this.prisma.order.count({ where }),
      ]);

      return {
        data,
        meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
      };
    } catch {
      throw new BadRequestException('Error al obtener órdenes');
    }
  }

  async findById(id: string, user: { id: string; role: string }) {
    try {
      const order = await this.prisma.order.findUnique({
        where: { id },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
          address: true,
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  images: true,
                  artesanoId: true,
                  artesano: { select: { id: true, firstName: true, lastName: true } },
                },
              },
            },
          },
          payment: true,
        },
      });

      if (!order) {
        throw new NotFoundException('Orden no encontrada');
      }

      // Check ownership
      if (user.role === 'CLIENTE' && order.userId !== user.id) {
        throw new ForbiddenException('No tienes acceso a esta orden');
      }

      if (user.role === 'ARTESANO') {
        const ownsItem = order.items.some(
          (item) => item.product.artesanoId === user.id,
        );
        if (!ownsItem) {
          throw new ForbiddenException('No tienes acceso a esta orden');
        }
      }

      return order;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) throw error;
      throw new BadRequestException('Error al obtener orden');
    }
  }

  async updateStatus(id: string, dto: UpdateStatusDto, userRole: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }

    if (!['ADMIN', 'ARTESANO'].includes(userRole)) {
      throw new ForbiddenException('No tienes permiso para cambiar el estado de la orden');
    }

    try {
      return await this.prisma.order.update({
        where: { id },
        data: { status: dto.status as any },
        include: {
          items: { include: { product: { select: { id: true, name: true } } } },
        },
      });
    } catch {
      throw new BadRequestException('Error al actualizar estado de la orden');
    }
  }

  async registerShipping(id: string, dto: RegisterShippingDto, user: { id: string; role: string }) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Orden no encontrada');

    if (user.role === 'ARTESANO') {
      const ownsItem = await this.prisma.orderItem.findFirst({
        where: { orderId: id, product: { artesanoId: user.id } },
      });
      if (!ownsItem) throw new ForbiddenException('No tienes permiso');
    } else if (user.role !== 'ADMIN') {
      throw new ForbiddenException('No tienes permiso');
    }

    try {
      return await this.prisma.order.update({
        where: { id },
        data: {
          carrier: dto.carrier,
          trackingNumber: dto.trackingNumber,
          estimatedDelivery: dto.estimatedDelivery ? new Date(dto.estimatedDelivery) : null,
          status: 'ENVIADO',
          shippedAt: new Date(),
          notes: dto.notes ?? order.notes,
        },
      });
    } catch {
      throw new BadRequestException('Error al registrar el envío');
    }
  }

  async cancel(id: string, userId: string, userRole: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException('Orden no encontrada');
    }

    if (userRole === 'CLIENTE' && order.userId !== userId) {
      throw new ForbiddenException('No puedes cancelar esta orden');
    }

    if (!['PENDIENTE', 'CONFIRMADO'].includes(order.status)) {
      throw new BadRequestException(
        'Solo se pueden cancelar órdenes en estado PENDIENTE o CONFIRMADO',
      );
    }

    try {
      await this.prisma.$transaction(async (tx) => {
        // Restore stock
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }

        // Cancel order and payment
        await tx.order.update({
          where: { id },
          data: { status: 'CANCELADO' },
        });

        await tx.payment.updateMany({
          where: { orderId: id },
          data: { status: 'REEMBOLSADO' },
        });
      });

      return { message: 'Orden cancelada exitosamente' };
    } catch {
      throw new BadRequestException('Error al cancelar la orden');
    }
  }
}
