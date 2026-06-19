import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    isActive?: boolean;
  }) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.role) {
      where.role = query.role;
    }

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    try {
      const [data, total] = await Promise.all([
        this.prisma.user.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            phone: true,
            avatar: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
        this.prisma.user.count({ where }),
      ]);

      return {
        data,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new BadRequestException('Error al obtener usuarios');
    }
  }

  async findById(id: string) {
    try {
      const user = await this.prisma.user.findUnique({ where: { id } });
      if (!user) {
        throw new NotFoundException(`Usuario con id ${id} no encontrado`);
      }
      return user;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Error al buscar usuario');
    }
  }

  async findByEmail(email: string) {
    try {
      return await this.prisma.user.findUnique({ where: { email } });
    } catch {
      return null;
    }
  }

  async create(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
    role?: string;
  }) {
    try {
      return await this.prisma.user.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password,
          phone: data.phone,
          role: (data.role as any) || 'CLIENTE',
          isActive: true,
        },
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('El email ya está registrado');
      }
      throw new BadRequestException('Error al crear usuario');
    }
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findById(id);
    try {
      return await this.prisma.user.update({
        where: { id },
        data: {
          ...(dto.firstName && { firstName: dto.firstName }),
          ...(dto.lastName && { lastName: dto.lastName }),
          ...(dto.phone !== undefined && { phone: dto.phone }),
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          phone: true,
          avatar: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    } catch {
      throw new BadRequestException('Error al actualizar usuario');
    }
  }

  async updatePassword(id: string, dto: ChangePasswordDto) {
    const user = await this.findById(id);

    const passwordMatch = await bcrypt.compare(dto.oldPassword, user.password);
    if (!passwordMatch) {
      throw new BadRequestException('La contraseña actual es incorrecta');
    }

    const hashed = await bcrypt.hash(dto.newPassword, 12);

    try {
      await this.prisma.user.update({
        where: { id },
        data: { password: hashed, refreshToken: null },
      });
      return { message: 'Contraseña actualizada exitosamente' };
    } catch {
      throw new BadRequestException('Error al actualizar contraseña');
    }
  }

  async remove(id: string) {
    await this.findById(id);
    try {
      await this.prisma.user.update({
        where: { id },
        data: { isActive: false, refreshToken: null },
      });
      return { message: 'Usuario desactivado exitosamente' };
    } catch {
      throw new BadRequestException('Error al eliminar usuario');
    }
  }

  async getUserAddresses(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findArtesanos(query: { page?: number; limit?: number; search?: string }) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(50, Math.max(1, query.limit || 12));
    const skip = (page - 1) * limit;

    const where: any = { role: 'ARTESANO', isActive: true };

    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          avatar: true,
          phone: true,
          createdAt: true,
          _count: { select: { products: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findArtesanoById(id: string) {
    const artesano = await this.prisma.user.findUnique({
      where: { id, role: 'ARTESANO', isActive: true },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        avatar: true,
        phone: true,
        createdAt: true,
        _count: { select: { products: true } },
      },
    });

    if (!artesano) {
      throw new NotFoundException('Artesano no encontrado');
    }

    return artesano;
  }

  async updateRefreshToken(id: string, token: string | null) {
    try {
      await this.prisma.user.update({
        where: { id },
        data: { refreshToken: token },
      });
    } catch {
      // Silently fail — token update is not critical
    }
  }

  async updateAvatar(id: string, avatarUrl: string) {
    await this.findById(id);
    try {
      return await this.prisma.user.update({
        where: { id },
        data: { avatar: avatarUrl },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          avatar: true,
        },
      });
    } catch {
      throw new BadRequestException('Error al actualizar avatar');
    }
  }

  async getUserOrders(id: string, query: { page?: number; limit?: number }) {
    await this.findById(id);

    const page = Math.max(1, query.page || 1);
    const limit = Math.min(50, Math.max(1, query.limit || 10));
    const skip = (page - 1) * limit;

    try {
      const [data, total] = await Promise.all([
        this.prisma.order.findMany({
          where: { userId: id },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            items: {
              include: { product: { select: { name: true, images: true } } },
            },
          },
        }),
        this.prisma.order.count({ where: { userId: id } }),
      ]);

      return {
        data,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch {
      throw new BadRequestException('Error al obtener órdenes del usuario');
    }
  }
}
