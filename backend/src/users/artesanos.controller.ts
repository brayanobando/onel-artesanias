import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { UsersService } from './users.service';

@ApiTags('Artesanos')
@Controller('artesanos')
export class ArtesanosController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Listar artesanos activos (público)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Lista paginada de artesanos' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.usersService.findArtesanos({ page, limit, search });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener perfil público de un artesano' })
  @ApiResponse({ status: 200, description: 'Perfil del artesano' })
  @ApiResponse({ status: 404, description: 'Artesano no encontrado' })
  findOne(@Param('id') id: string) {
    return this.usersService.findArtesanoById(id);
  }
}
