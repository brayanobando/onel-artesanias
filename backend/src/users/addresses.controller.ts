import { Controller, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

class CreateAddressDto {
  @IsString() label: string;
  @IsString() street: string;
  @IsString() city: string;
  @IsString() department: string;
  @IsOptional() @IsString() postalCode?: string;
  @IsString() userId: string;
}

@ApiTags('Addresses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('addresses')
export class AddressesController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  @ApiOperation({ summary: 'Crear dirección de envío' })
  @ApiResponse({ status: 201, description: 'Dirección creada' })
  async create(@Body() dto: CreateAddressDto, @CurrentUser() user: any) {
    if (user.role !== 'ADMIN' && user.id !== dto.userId) {
      throw new ForbiddenException('No puedes crear direcciones para otro usuario');
    }
    return this.prisma.address.create({
      data: {
        userId: dto.userId,
        label: dto.label ?? 'Casa',
        street: dto.street,
        city: dto.city,
        department: dto.department,
        postalCode: dto.postalCode,
      },
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar dirección' })
  @ApiResponse({ status: 200, description: 'Dirección eliminada' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    const addr = await this.prisma.address.findUnique({ where: { id } });
    if (!addr) throw new NotFoundException('Dirección no encontrada');
    if (user.role !== 'ADMIN' && addr.userId !== user.id) {
      throw new ForbiddenException('No puedes eliminar esta dirección');
    }
    await this.prisma.address.delete({ where: { id } });
    return { message: 'Dirección eliminada' };
  }
}
