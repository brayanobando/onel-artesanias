import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Estadísticas del dashboard (Admin)' })
  @ApiResponse({ status: 200, description: 'KPIs y datos del dashboard' })
  getDashboardStats() {
    return this.reportsService.getDashboardStats();
  }

  @Get('sales')
  @ApiOperation({ summary: 'Reporte de ventas por rango de fechas (Admin)' })
  @ApiQuery({ name: 'startDate', required: true, type: String, example: '2025-01-01' })
  @ApiQuery({ name: 'endDate', required: true, type: String, example: '2025-12-31' })
  @ApiResponse({ status: 200, description: 'Reporte de ventas' })
  getSalesReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.reportsService.getSalesReport(startDate, endDate);
  }

  @Get('products')
  @ApiOperation({ summary: 'Estadísticas de productos (Admin)' })
  @ApiResponse({ status: 200, description: 'Estadísticas: más vendidos, bajo stock, categorías' })
  getProductStats() {
    return this.reportsService.getProductStats();
  }

  @Get('revenue')
  @ApiOperation({ summary: 'Ingresos desglosados por período (Admin)' })
  @ApiQuery({
    name: 'period',
    required: false,
    enum: ['day', 'week', 'month'],
    example: 'month',
  })
  @ApiResponse({ status: 200, description: 'Ingresos agrupados por día/semana/mes' })
  getRevenueByPeriod(@Query('period') period: 'day' | 'week' | 'month' = 'month') {
    return this.reportsService.getRevenueByPeriod(period);
  }
}
