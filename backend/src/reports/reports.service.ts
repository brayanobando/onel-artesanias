import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    try {
      const [
        totalUsers,
        totalProducts,
        totalOrders,
        revenueResult,
        recentOrders,
        lowStockProducts,
        ordersByStatus,
      ] = await Promise.all([
        this.prisma.user.count({ where: { isActive: true } }),
        this.prisma.product.count({ where: { isActive: true } }),
        this.prisma.order.count(),
        this.prisma.payment.aggregate({
          where: { status: 'APROBADO' },
          _sum: { amount: true },
        }),
        this.prisma.order.findMany({
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
            payment: { select: { status: true, amount: true } },
          },
        }),
        this.prisma.product.findMany({
          where: { isActive: true, stock: { lte: 5 } },
          orderBy: { stock: 'asc' },
          take: 10,
          select: {
            id: true,
            name: true,
            slug: true,
            stock: true,
            price: true,
            images: true,
            artesano: { select: { firstName: true, lastName: true } },
          },
        }),
        this.prisma.order.groupBy({
          by: ['status'],
          _count: { status: true },
        }),
      ]);

      return {
        summary: {
          totalUsers,
          totalProducts,
          totalOrders,
          totalRevenue: Number(revenueResult._sum.amount || 0),
        },
        ordersByStatus: ordersByStatus.map((o) => ({
          status: o.status,
          count: o._count.status,
        })),
        recentOrders,
        lowStockProducts,
      };
    } catch {
      throw new BadRequestException('Error al obtener estadísticas del dashboard');
    }
  }

  async getSalesReport(startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new BadRequestException('Fechas inválidas');
    }

    if (start > end) {
      throw new BadRequestException('La fecha de inicio debe ser anterior a la fecha de fin');
    }

    // Add 1 day to endDate to make it inclusive
    end.setDate(end.getDate() + 1);

    try {
      const [orders, payments, ordersByDay] = await Promise.all([
        this.prisma.order.findMany({
          where: { createdAt: { gte: start, lt: end } },
          include: {
            items: {
              include: {
                product: { select: { name: true, categoryId: true } },
              },
            },
            payment: { select: { status: true, amount: true, method: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.payment.aggregate({
          where: {
            status: 'APROBADO',
            paidAt: { gte: start, lt: end },
          },
          _sum: { amount: true },
          _count: { id: true },
        }),
        this.prisma.$queryRaw<Array<{ date: string; count: number; revenue: number }>>`
          SELECT
            DATE(o.created_at)::text AS date,
            COUNT(o.id)::int AS count,
            COALESCE(SUM(p.amount), 0)::float AS revenue
          FROM orders o
          LEFT JOIN payments p ON p.order_id = o.id AND p.status = 'APROBADO'
          WHERE o.created_at >= ${start} AND o.created_at < ${end}
          GROUP BY DATE(o.created_at)
          ORDER BY DATE(o.created_at) ASC
        `,
      ]);

      return {
        period: { startDate, endDate },
        summary: {
          totalOrders: orders.length,
          approvedPayments: Number(payments._count.id),
          totalRevenue: Number(payments._sum.amount || 0),
          averageOrderValue:
            payments._count.id > 0
              ? Number(payments._sum.amount || 0) / Number(payments._count.id)
              : 0,
        },
        dailyBreakdown: ordersByDay,
        orders,
      };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException('Error al generar reporte de ventas');
    }
  }

  async getProductStats() {
    try {
      const [bestSellers, lowStock, topCategories, totalActive, totalFeatured] =
        await Promise.all([
          this.prisma.orderItem.groupBy({
            by: ['productId'],
            _sum: { quantity: true, subtotal: true },
            _count: { id: true },
            orderBy: { _sum: { quantity: 'desc' } },
            take: 10,
          }),
          this.prisma.product.findMany({
            where: { isActive: true, stock: { lte: 10 } },
            orderBy: { stock: 'asc' },
            take: 15,
            select: {
              id: true,
              name: true,
              slug: true,
              stock: true,
              price: true,
              images: true,
              artesano: { select: { id: true, firstName: true, lastName: true } },
              category: { select: { id: true, name: true } },
            },
          }),
          this.prisma.category.findMany({
            where: { isActive: true },
            include: {
              _count: { select: { products: { where: { isActive: true } } } },
            },
            orderBy: { products: { _count: 'desc' } },
          }),
          this.prisma.product.count({ where: { isActive: true } }),
          this.prisma.product.count({ where: { isActive: true, isFeatured: true } }),
        ]);

      // Enrich best sellers with product details
      const productIds = bestSellers.map((b) => b.productId);
      const products = await this.prisma.product.findMany({
        where: { id: { in: productIds } },
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          images: true,
          stock: true,
        },
      });

      const enrichedBestSellers = bestSellers.map((b) => ({
        ...b,
        totalQuantitySold: b._sum.quantity,
        totalRevenue: Number(b._sum.subtotal || 0),
        totalOrders: b._count.id,
        product: products.find((p) => p.id === b.productId),
      }));

      return {
        summary: {
          totalActive,
          totalFeatured,
          lowStockCount: lowStock.length,
        },
        bestSellers: enrichedBestSellers,
        lowStock,
        topCategories: topCategories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          productCount: c._count.products,
        })),
      };
    } catch {
      throw new BadRequestException('Error al obtener estadísticas de productos');
    }
  }

  async getRevenueByPeriod(period: 'day' | 'week' | 'month' = 'month') {
    let groupByFormat: string;
    let limit: number;

    switch (period) {
      case 'day':
        groupByFormat = 'YYYY-MM-DD';
        limit = 30; // Last 30 days
        break;
      case 'week':
        groupByFormat = 'IYYY-IW';
        limit = 12; // Last 12 weeks
        break;
      case 'month':
      default:
        groupByFormat = 'YYYY-MM';
        limit = 12; // Last 12 months
        break;
    }

    try {
      const revenueData = await this.prisma.$queryRaw<
        Array<{ period: string; revenue: number; orders: number }>
      >`
        SELECT
          TO_CHAR(p.paid_at, ${groupByFormat}) AS period,
          SUM(p.amount)::float AS revenue,
          COUNT(p.id)::int AS orders
        FROM payments p
        WHERE p.status = 'APROBADO'
          AND p.paid_at IS NOT NULL
          AND p.paid_at >= NOW() - INTERVAL '1 ${period === 'day' ? 'month' : period === 'week' ? '3 months' : 'year'}'
        GROUP BY TO_CHAR(p.paid_at, ${groupByFormat})
        ORDER BY period DESC
        LIMIT ${limit}
      `;

      const totalRevenue = revenueData.reduce((sum, r) => sum + r.revenue, 0);
      const totalOrders = revenueData.reduce((sum, r) => sum + r.orders, 0);

      return {
        period,
        totalRevenue,
        totalOrders,
        averagePerPeriod: revenueData.length > 0 ? totalRevenue / revenueData.length : 0,
        breakdown: revenueData.reverse(), // Chronological order
      };
    } catch {
      throw new BadRequestException('Error al obtener reporte de ingresos por período');
    }
  }
}
