import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as compression from 'compression';
import * as cookieParser from 'cookie-parser';
import * as express from 'express';
import * as fs from 'fs';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { DecimalTransformInterceptor } from './common/interceptors/decimal-transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3001);
  const frontendUrl = configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
  const uploadsDir = configService.get<string>('UPLOADS_DIR', '/tmp/uploads');

  // ── Seguridad ──────────────────────────────────────────────────────────
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(compression());
  app.use(cookieParser());

  // ── Archivos estáticos (imágenes subidas) ──────────────────────────────
  // Crea el directorio si no existe
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  // Sirve /tmp/uploads en la ruta /uploads
  app.use('/uploads', express.static(uploadsDir, {
    maxAge: '7d',
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
    },
  }));

  // ── CORS ──────────────────────────────────────────────────────────────
  app.enableCors({
    origin: [frontendUrl, 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // ── Prefijo global ────────────────────────────────────────────────────
  app.setGlobalPrefix('api');

  // ── Pipes y filtros globales ──────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
    new LoggingInterceptor(),
    new DecimalTransformInterceptor(),   // ← convierte Decimal → number
  );

  // ── Swagger ───────────────────────────────────────────────────────────
  const config = new DocumentBuilder()
    .setTitle("O'nel Artesanías API")
    .setDescription("API REST para la plataforma de comercio justo O'nel — Artesanías Puerto Caicedo Putumayo")
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Autenticación y autorización')
    .addTag('users', 'Gestión de usuarios')
    .addTag('products', 'Catálogo de productos')
    .addTag('categories', 'Categorías de productos')
    .addTag('orders', 'Pedidos')
    .addTag('payments', 'Pagos')
    .addTag('uploads', 'Gestión de imágenes')
    .addTag('reports', 'Reportes y estadísticas')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  console.log(`\n🚀 O'nel Backend corriendo en: http://localhost:${port}/api`);
  console.log(`🖼️  Archivos estáticos en:      http://localhost:${port}/uploads`);
  console.log(`📚 Swagger docs:               http://localhost:${port}/api/docs\n`);
}
bootstrap();
