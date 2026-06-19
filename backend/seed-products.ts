/**
 * O'nel — Seeder de productos con MinIO
 * Sube imágenes a MinIO (persistente) en vez de /tmp (efímero).
 *
 * Ejecutar dentro del contenedor:
 *   docker cp "Diseño Pagina/productos" onel_backend:/tmp/imgs
 *   docker cp backend/seed-products.ts  onel_backend:/app/seed-products.ts
 *   docker exec onel_backend npx ts-node seed-products.ts
 */

import { PrismaClient } from '@prisma/client';
import * as fs   from 'fs';
import * as path from 'path';
import * as Minio from 'minio';

const prisma = new PrismaClient();

// ── Directorio de imágenes copiadas al contenedor ──────────────
const IMGS_DIR = '/tmp/imgs';

// ── MinIO ───────────────────────────────────────────────────────
const MINIO_ENDPOINT   = process.env.MINIO_ENDPOINT   ?? 'minio';
const MINIO_PORT       = parseInt(process.env.MINIO_PORT ?? '9000', 10);
const MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY  ?? 'onel_minio_user';
const MINIO_SECRET_KEY = process.env.MINIO_SECRET_KEY  ?? 'onel_minio_pass';
const MINIO_BUCKET     = process.env.MINIO_BUCKET      ?? 'onel-images';
// URL pública accesible desde el navegador
const MINIO_PUBLIC_URL = process.env.MINIO_PUBLIC_URL  ?? 'http://localhost:9000';

// ── Fallback local (si MinIO no responde) ───────────────────────
const UPLOADS_DIR = '/tmp/uploads/products';
const BASE_URL    = process.env.APP_URL ?? 'http://localhost:3001';

// ══════════════════════════════════════════════════════════════
//  CATÁLOGO
// ══════════════════════════════════════════════════════════════
const CATALOGO = [
  {
    archivo    : 'aretes tejidos.png',
    nombre     : 'Aretes Tejidos Yanacona',
    precio     : 55000,
    stock      : 15,
    categoria  : 'Accesorios',
    materiales : ['Chaquiras de vidrio', 'Hilo de nylon', 'Ganchos dorados'],
    tecnica    : 'Tejido con aguja y chaquiras',
    descripcion: 'Aretes artesanales tejidos a mano con chaquiras de colores vibrantes inspirados en la cosmovisión Yanacona. Cada par es único, con patrones geométricos ancestrales en tonos azul, rojo, amarillo y naranja. Ligeros y elegantes, perfectos para cualquier ocasión.',
    origen     : 'Puerto Caicedo, Putumayo',
    destacado  : true,
  },
  {
    archivo    : 'bolso tejifo yanacona.png',
    nombre     : 'Bolso Tejido Yanacona',
    precio     : 95000,
    stock      : 8,
    categoria  : 'Tejidos',
    materiales : ['Fibra de palma', 'Hilo de algodón negro', 'Cuero natural'],
    tecnica    : 'Tejido en espiral con palma y algodón',
    descripcion: 'Bolso tejido a mano con fibra de palma y algodón en colores naturales beige y negro. Diseño geométrico con rombos y triángulos típicos del Pueblo Yanacona. Resistente y funcional, con asa larga para llevar al hombro. Ideal como bolso de mercado o de playa.',
    origen     : 'Puerto Caicedo, Putumayo',
    destacado  : true,
  },
  {
    archivo    : 'caja tejida.png',
    nombre     : 'Caja Tejida con Tapa',
    precio     : 75000,
    stock      : 10,
    categoria  : 'Cestería',
    materiales : ['Fibra de palma', 'Hilo de iraca', 'Tintura natural'],
    tecnica    : 'Cestería en espiral con palma e iraca',
    descripcion: 'Caja tejida en cestería tradicional con tapa y remate esférico. Elaborada con palma e iraca entretejidas en diseños geométricos bicolor negros y ocres. Perfecta para guardar joyas, especias o como pieza decorativa.',
    origen     : 'Puerto Caicedo, Putumayo',
    destacado  : false,
  },
  {
    archivo    : 'canasto yanacona.png',
    nombre     : 'Canasto Yanacona',
    precio     : 65000,
    stock      : 12,
    categoria  : 'Cestería',
    materiales : ['Fibra de palma', 'Iraca', 'Tintura vegetal negra'],
    tecnica    : 'Cestería en espiral',
    descripcion: 'Canasto abierto tejido en cestería tradicional con palma e iraca. Diseño bicolor con patrones geométricos en negro y beige dorado. Resistente y versátil, ideal para organizar el hogar o como elemento decorativo.',
    origen     : 'Puerto Caicedo, Putumayo',
    destacado  : false,
  },
  {
    archivo    : 'cuenco ceramico tradicional.png',
    nombre     : 'Cuenco Cerámico Tradicional',
    precio     : 80000,
    stock      : 7,
    categoria  : 'Cerámica',
    materiales : ['Arcilla local', 'Óxidos minerales naturales', 'Barro negro'],
    tecnica    : 'Modelado a mano y quema en horno artesanal',
    descripcion: 'Cuenco cerámico elaborado con arcilla local y decorado con motivos geométricos ancestrales en negro sobre terracota. Cada pieza es modelada y quemada a mano conservando técnicas milenarias del Pueblo Yanacona.',
    origen     : 'Puerto Caicedo, Putumayo',
    destacado  : true,
  },
  {
    archivo    : 'figura tallada.png',
    nombre     : 'Figura Tallada en Madera',
    precio     : 115000,
    stock      : 5,
    categoria  : 'Tallas en Madera',
    materiales : ['Madera de cedro local', 'Cera de abejas', 'Pigmentos naturales'],
    tecnica    : 'Talla manual con formones y gubias',
    descripcion: 'Figura antropomorfa tallada a mano en madera de cedro local. Representa a un ancestro del Pueblo Yanacona, con rasgos faciales detallados y postura meditativa. Acabado en cera de abejas que resalta la veta natural de la madera.',
    origen     : 'Puerto Caicedo, Putumayo',
    destacado  : true,
  },
  {
    archivo    : 'jarron ceramico.png',
    nombre     : 'Jarrón Cerámico Yanacona',
    precio     : 85000,
    stock      : 6,
    categoria  : 'Cerámica',
    materiales : ['Arcilla local', 'Óxidos de hierro', 'Engobe negro'],
    tecnica    : 'Modelado a mano y decoración con engobe',
    descripcion: 'Jarrón globular de cerámica artesanal decorado con frisos geométricos en negro y terracota: rombos, triángulos y flores estilizadas. Elaborado a mano con arcilla local y quemado en horno de leña.',
    origen     : 'Puerto Caicedo, Putumayo',
    destacado  : false,
  },
  {
    archivo    : 'tapiz yanacona.png',
    nombre     : 'Tapiz Tejido Yanacona',
    precio     : 105000,
    stock      : 6,
    categoria  : 'Tejidos',
    materiales : ['Hilo de algodón', 'Lana natural', 'Vara de bambú'],
    tecnica    : 'Tejido en telar con nudo macramé',
    descripcion: 'Tapiz decorativo tejido en telar con diseño geométrico central en naranja, ocre y verde sobre fondo negro. Inspirado en los patrones cosmogónicos del Pueblo Yanacona. Incluye vara de bambú para colgar.',
    origen     : 'Puerto Caicedo, Putumayo',
    destacado  : true,
  },
];

// ══════════════════════════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════════════════════════

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

async function setupMinio(client: Minio.Client): Promise<void> {
  const exists = await client.bucketExists(MINIO_BUCKET);
  if (!exists) {
    await client.makeBucket(MINIO_BUCKET, 'us-east-1');
    console.log(`  📦 Bucket "${MINIO_BUCKET}" creado`);
  }
  // Política pública de lectura
  const policy = JSON.stringify({
    Version: '2012-10-17',
    Statement: [{
      Effect   : 'Allow',
      Principal: { AWS: ['*'] },
      Action   : ['s3:GetObject'],
      Resource : [`arn:aws:s3:::${MINIO_BUCKET}/*`],
    }],
  });
  await client.setBucketPolicy(MINIO_BUCKET, policy);
}

async function uploadImageMinio(
  client: Minio.Client,
  archivo: string,
): Promise<string | null> {
  const src = path.join(IMGS_DIR, archivo);
  if (!fs.existsSync(src)) {
    console.warn(`  ⚠️  Imagen no encontrada: ${src}`);
    return null;
  }
  const ext      = path.extname(archivo);
  const filename = `products/${Date.now()}-${slugify(archivo.replace(ext, ''))}${ext}`;
  const buffer   = fs.readFileSync(src);

  await client.putObject(MINIO_BUCKET, filename, buffer, buffer.length, {
    'Content-Type': 'image/png',
  });

  return `${MINIO_PUBLIC_URL}/${MINIO_BUCKET}/${filename}`;
}

function uploadImageLocal(archivo: string): string | null {
  const src = path.join(IMGS_DIR, archivo);
  if (!fs.existsSync(src)) {
    console.warn(`  ⚠️  Imagen no encontrada: ${src}`);
    return null;
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const filename = `${Date.now()}-${slugify(archivo.replace('.png', ''))}.png`;
  fs.copyFileSync(src, path.join(UPLOADS_DIR, filename));
  return `${BASE_URL}/uploads/products/${filename}`;
}

// ══════════════════════════════════════════════════════════════
//  MAIN
// ══════════════════════════════════════════════════════════════

async function main() {
  console.log('\n╔══════════════════════════════════════════════════╗');
  console.log('║   O\'nel — Seeder de productos (8 items)         ║');
  console.log('╚══════════════════════════════════════════════════╝\n');

  // ── Inicializar MinIO ─────────────────────────────────────
  let minioClient: Minio.Client | null = null;
  try {
    minioClient = new Minio.Client({
      endPoint : MINIO_ENDPOINT,
      port     : MINIO_PORT,
      useSSL   : false,
      accessKey: MINIO_ACCESS_KEY,
      secretKey: MINIO_SECRET_KEY,
    });
    await setupMinio(minioClient);
    console.log(`✅ MinIO conectado → ${MINIO_ENDPOINT}:${MINIO_PORT}  bucket: ${MINIO_BUCKET}`);
    console.log(`   URLs públicas: ${MINIO_PUBLIC_URL}/${MINIO_BUCKET}/products/...\n`);
  } catch (e: any) {
    console.warn(`⚠️  MinIO no disponible (${e.message}) — usando almacenamiento local /tmp`);
    minioClient = null;
  }

  // ── Borrar productos de ejemplo anteriores ────────────────
  console.log('🗑️  Eliminando productos anteriores del seeder...');
  const nombresABorrar = CATALOGO.map(c => c.nombre);
  const deleted = await prisma.product.deleteMany({
    where: { name: { in: nombresABorrar } },
  });
  console.log(`   ✅ ${deleted.count} producto(s) eliminados\n`);

  // ── Artesano ──────────────────────────────────────────────
  const artesano = await prisma.user.findFirst({
    where    : { role: 'ARTESANO', isActive: true },
    orderBy  : { createdAt: 'asc' },
  });

  if (!artesano) {
    console.error('❌ No hay artesanos activos. Crea uno primero.');
    process.exit(1);
  }
  console.log(`👨‍🎨 Artesano: ${artesano.firstName} ${artesano.lastName}  [${artesano.id}]\n`);

  // ── Categorías y productos ────────────────────────────────
  let creados = 0;
  let errores = 0;

  for (const item of CATALOGO) {
    console.log(`──────────────────────────────────────────────────`);
    console.log(`📦 ${item.nombre}`);

    // Categoría
    let categoria = await prisma.category.findFirst({
      where: { name: { equals: item.categoria, mode: 'insensitive' } },
    });
    if (!categoria) {
      categoria = await prisma.category.create({
        data: {
          name       : item.categoria,
          slug       : slugify(item.categoria),
          description: `Artesanías ${item.categoria} del Pueblo Yanacona`,
          isActive   : true,
        },
      });
      console.log(`   🏷️  Categoría '${item.categoria}' creada`);
    } else {
      console.log(`   🏷️  Categoría: ${categoria.name}`);
    }

    // Imagen (MinIO primero, local como fallback)
    let imageUrl: string | null = null;
    if (minioClient) {
      imageUrl = await uploadImageMinio(minioClient, item.archivo);
      if (imageUrl) console.log(`   📸 Imagen subida a MinIO ✓`);
    } else {
      imageUrl = uploadImageLocal(item.archivo);
      if (imageUrl) console.log(`   📸 Imagen guardada localmente ✓`);
    }
    if (!imageUrl) console.log(`   📸 Sin imagen`);

    // Producto
    const slug = slugify(item.nombre);
    try {
      const existing = await prisma.product.findUnique({ where: { slug } });
      if (existing) await prisma.product.delete({ where: { slug } });

      await prisma.product.create({
        data: {
          name       : item.nombre,
          slug,
          description: item.descripcion,
          price      : item.precio,
          stock      : item.stock,
          categoryId : categoria.id,
          artesanoId : artesano.id,
          materials  : item.materiales,
          technique  : item.tecnica,
          origin     : item.origen,
          images     : imageUrl ? [imageUrl] : [],
          isFeatured : item.destacado,
          isActive   : true,
        },
      });

      console.log(`   💰 $${item.precio.toLocaleString('es-CO')} COP  |  Stock: ${item.stock}`);
      console.log(`   ✅ CREADO`);
      creados++;
    } catch (e: any) {
      console.error(`   ❌ Error: ${e.message}`);
      errores++;
    }
  }

  // ── Resumen ───────────────────────────────────────────────
  console.log('\n══════════════════════════════════════════════════');
  console.log(`  ✅ Creados: ${creados}   ❌ Errores: ${errores}`);
  console.log('══════════════════════════════════════════════════');
  console.log('\n  🛍️  http://localhost:3000/tienda');
  console.log('  🖼️  http://localhost:9001  ← Consola MinIO\n');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
