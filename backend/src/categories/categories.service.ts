import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { PartialType } from '@nestjs/swagger';

class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    try {
      return await this.prisma.category.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { products: { where: { isActive: true } } } },
        },
      });
    } catch {
      throw new BadRequestException('Error al obtener categorías');
    }
  }

  async findBySlug(slug: string) {
    try {
      const category = await this.prisma.category.findUnique({
        where: { slug },
        include: {
          products: {
            where: { isActive: true },
            take: 20,
            orderBy: { createdAt: 'desc' },
            include: {
              artesano: { select: { id: true, firstName: true, lastName: true } },
            },
          },
        },
      });

      if (!category || !category.isActive) {
        throw new NotFoundException('Categoría no encontrada');
      }

      return category;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Error al buscar categoría');
    }
  }

  async findById(id: string) {
    try {
      const category = await this.prisma.category.findUnique({ where: { id } });
      if (!category) {
        throw new NotFoundException('Categoría no encontrada');
      }
      return category;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Error al buscar categoría');
    }
  }

  async create(dto: CreateCategoryDto) {
    try {
      return await this.prisma.category.create({
        data: {
          name: dto.name,
          slug: dto.slug,
          description: dto.description,
          image: dto.image,
          isActive: true,
        },
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('Ya existe una categoría con ese nombre o slug');
      }
      throw new BadRequestException('Error al crear categoría');
    }
  }

  async update(id: string, dto: Partial<CreateCategoryDto>) {
    await this.findById(id);
    try {
      return await this.prisma.category.update({
        where: { id },
        data: {
          ...(dto.name && { name: dto.name }),
          ...(dto.slug && { slug: dto.slug }),
          ...(dto.description !== undefined && { description: dto.description }),
          ...(dto.image !== undefined && { image: dto.image }),
        },
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('Ya existe una categoría con ese slug o nombre');
      }
      throw new BadRequestException('Error al actualizar categoría');
    }
  }

  async remove(id: string) {
    await this.findById(id);
    try {
      await this.prisma.category.update({
        where: { id },
        data: { isActive: false },
      });
      return { message: 'Categoría desactivada exitosamente' };
    } catch {
      throw new BadRequestException('Error al eliminar categoría');
    }
  }
}
