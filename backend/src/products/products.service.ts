import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: {
    page?: number;
    limit?: number;
    categoryId?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    artesanoId?: string;
    featured?: boolean;
  }) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = { isActive: true };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { technique: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.artesanoId) {
      where.artesanoId = query.artesanoId;
    }

    if (query.featured !== undefined) {
      where.isFeatured = query.featured;
    }

    const minPrice = query.minPrice !== undefined ? Number(query.minPrice) : null;
    const maxPrice = query.maxPrice !== undefined ? Number(query.maxPrice) : null;
    if ((minPrice !== null && !isNaN(minPrice)) || (maxPrice !== null && !isNaN(maxPrice))) {
      where.price = {};
      if (minPrice !== null && !isNaN(minPrice) && minPrice > 0) where.price.gte = minPrice;
      if (maxPrice !== null && !isNaN(maxPrice) && maxPrice > 0) where.price.lte = maxPrice;
    }

    try {
      const [data, total] = await Promise.all([
        this.prisma.product.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            category: { select: { id: true, name: true, slug: true } },
            artesano: { select: { id: true, firstName: true, lastName: true, avatar: true } },
            reviews: { select: { rating: true } },
          },
        }),
        this.prisma.product.count({ where }),
      ]);

      const enriched = data.map((p) => ({
        ...p,
        avgRating:
          p.reviews.length > 0
            ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
            : null,
        reviewCount: p.reviews.length,
        reviews: undefined,
      }));

      return {
        data: enriched,
        meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
      };
    } catch (error) {
      throw new BadRequestException('Error al obtener productos');
    }
  }

  async findFeatured() {
    try {
      return await this.prisma.product.findMany({
        where: { isActive: true, isFeatured: true },
        take: 12,
        orderBy: { updatedAt: 'desc' },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          artesano: { select: { id: true, firstName: true, lastName: true } },
        },
      });
    } catch {
      throw new BadRequestException('Error al obtener productos destacados');
    }
  }

  async findBySlug(slug: string) {
    try {
      const product = await this.prisma.product.findUnique({
        where: { slug },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          artesano: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
              phone: true,
            },
          },
          reviews: {
            include: {
              user: { select: { id: true, firstName: true, lastName: true, avatar: true } },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!product || !product.isActive) {
        throw new NotFoundException('Producto no encontrado');
      }

      return product;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Error al buscar producto');
    }
  }

  async findById(id: string) {
    try {
      const product = await this.prisma.product.findUnique({
        where: { id },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          artesano: { select: { id: true, firstName: true, lastName: true } },
        },
      });

      if (!product) {
        throw new NotFoundException('Producto no encontrado');
      }

      return product;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Error al buscar producto');
    }
  }

  async create(dto: CreateProductDto, artesanoId: string) {
    let slug = generateSlug(dto.name);

    // Ensure slug uniqueness
    const existing = await this.prisma.product.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    try {
      return await this.prisma.product.create({
        data: {
          name: dto.name,
          slug,
          description: dto.description,
          price: dto.price,
          stock: dto.stock,
          categoryId: dto.categoryId,
          artesanoId,
          materials: dto.materials || [],
          technique: dto.technique,
          origin: dto.origin,
          images: dto.images || [],
          isActive: true,
          isFeatured: false,
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      });
    } catch (error: any) {
      if (error.code === 'P2003') {
        throw new BadRequestException('Categoría no encontrada');
      }
      throw new BadRequestException('Error al crear producto');
    }
  }

  async update(id: string, dto: UpdateProductDto, userId: string, userRole: string) {
    const product = await this.findById(id);

    if (userRole !== 'ADMIN' && product.artesanoId !== userId) {
      throw new ForbiddenException('No tienes permiso para editar este producto');
    }

    const updateData: any = {};

    if (dto.name) {
      updateData.name = dto.name;
      updateData.slug = generateSlug(dto.name);
    }
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.price !== undefined) updateData.price = dto.price;
    if (dto.stock !== undefined) updateData.stock = dto.stock;
    if (dto.categoryId !== undefined) updateData.categoryId = dto.categoryId;
    if (dto.materials !== undefined) updateData.materials = dto.materials;
    if (dto.technique !== undefined) updateData.technique = dto.technique;
    if (dto.origin !== undefined) updateData.origin = dto.origin;
    if (dto.images !== undefined) updateData.images = dto.images;
    if (dto.isFeatured !== undefined) updateData.isFeatured = dto.isFeatured;
    if (dto.isActive !== undefined) updateData.isActive = dto.isActive;

    try {
      return await this.prisma.product.update({
        where: { id },
        data: updateData,
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      });
    } catch {
      throw new BadRequestException('Error al actualizar producto');
    }
  }

  async remove(id: string, userId: string, userRole: string) {
    const product = await this.findById(id);

    if (userRole !== 'ADMIN' && product.artesanoId !== userId) {
      throw new ForbiddenException('No tienes permiso para eliminar este producto');
    }

    try {
      await this.prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      return { message: 'Producto desactivado exitosamente' };
    } catch {
      throw new BadRequestException('Error al eliminar producto');
    }
  }

  async updateImages(id: string, imageUrls: string[]) {
    const product = await this.findById(id);

    try {
      return await this.prisma.product.update({
        where: { id },
        data: { images: [...product.images, ...imageUrls] },
      });
    } catch {
      throw new BadRequestException('Error al actualizar imágenes');
    }
  }
}
