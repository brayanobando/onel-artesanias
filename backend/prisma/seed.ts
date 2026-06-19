import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de O\'nel Artesanías...');

  // ── Categorías ────────────────────────────────────────────────────────
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'tejidos' },
      update: {},
      create: { name: 'Tejidos', slug: 'tejidos', description: 'Bolsos, mochilas y tapices tejidos a mano' },
    }),
    prisma.category.upsert({
      where: { slug: 'ceramica' },
      update: {},
      create: { name: 'Cerámica', slug: 'ceramica', description: 'Cuencos, platos y figuras en cerámica tradicional' },
    }),
    prisma.category.upsert({
      where: { slug: 'tallas' },
      update: {},
      create: { name: 'Tallas en madera', slug: 'tallas', description: 'Figuras y esculturas talladas en madera nativa' },
    }),
    prisma.category.upsert({
      where: { slug: 'joyeria' },
      update: {},
      create: { name: 'Joyería', slug: 'joyeria', description: 'Collares, pulseras y aretes artesanales' },
    }),
    prisma.category.upsert({
      where: { slug: 'canastos' },
      update: {},
      create: { name: 'Canastos', slug: 'canastos', description: 'Canastos y cestos tradicionales del Putumayo' },
    }),
  ]);

  console.log('✅ Categorías creadas:', categories.length);

  // ── Usuarios ──────────────────────────────────────────────────────────
  const adminPass = await bcrypt.hash('Admin@1234', 12);
  const artPass   = await bcrypt.hash('Artesano@1234', 12);
  const clientPass = await bcrypt.hash('Cliente@1234', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@onel.com.co' },
    update: {},
    create: {
      email: 'admin@onel.com.co',
      password: adminPass,
      firstName: 'Admin',
      lastName: 'O\'nel',
      role: Role.ADMIN,
      isEmailVerified: true,
    },
  });

  const artesano1 = await prisma.user.upsert({
    where: { email: 'maria@onel.com.co' },
    update: {},
    create: {
      email: 'maria@onel.com.co',
      password: artPass,
      firstName: 'María',
      lastName: 'Lucumi',
      role: Role.ARTESANO,
      isEmailVerified: true,
    },
  });

  const artesano2 = await prisma.user.upsert({
    where: { email: 'luis@onel.com.co' },
    update: {},
    create: {
      email: 'luis@onel.com.co',
      password: artPass,
      firstName: 'Luis',
      lastName: 'Yalanda',
      role: Role.ARTESANO,
      isEmailVerified: true,
    },
  });

  const artesano3 = await prisma.user.upsert({
    where: { email: 'rosa@onel.com.co' },
    update: {},
    create: {
      email: 'rosa@onel.com.co',
      password: artPass,
      firstName: 'Rosa',
      lastName: 'Pillimue',
      role: Role.ARTESANO,
      isEmailVerified: true,
    },
  });

  const cliente = await prisma.user.upsert({
    where: { email: 'cliente@onel.com.co' },
    update: {},
    create: {
      email: 'cliente@onel.com.co',
      password: clientPass,
      firstName: 'Juan',
      lastName: 'García',
      role: Role.CLIENTE,
      isEmailVerified: true,
    },
  });

  console.log('✅ Usuarios creados: admin, artesanos y cliente');

  // ── Productos ─────────────────────────────────────────────────────────
  const tejidos = categories[0];
  const ceramica = categories[1];
  const tallas = categories[2];
  const canastos = categories[4];

  const productos = [
    {
      name: 'Bolso Tejido Yanacona',
      slug: 'bolso-tejido-yanacona',
      description: 'Hermoso bolso tejido a mano por artesanas del Pueblo Yanacona, con diseños geométricos tradicionales en lana virgen. Cada pieza es única e irrepetible.',
      price: 120000,
      stock: 8,
      images: ['https://images.unsplash.com/photo-1590736969596-b334f3a2a84a?w=600'],
      materials: ['Lana virgen', 'Algodón orgánico'],
      technique: 'Tejido en telar de cintura',
      origin: 'Puerto Caicedo, Putumayo',
      categoryId: tejidos.id,
      artesanoId: artesano1.id,
      isFeatured: true,
    },
    {
      name: 'Cuenco Cerámico Tradicional',
      slug: 'cuenco-ceramico-tradicional',
      description: 'Cuenco elaborado con técnica ancestral de modelado a mano, cocido en horno de leña. Decorado con motivos del cosmos Yanacona en óxidos naturales.',
      price: 85000,
      stock: 12,
      images: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600'],
      materials: ['Arcilla local', 'Óxidos naturales'],
      technique: 'Modelado a mano y cocción en horno de leña',
      origin: 'Puerto Caicedo, Putumayo',
      categoryId: ceramica.id,
      artesanoId: artesano2.id,
      isFeatured: true,
    },
    {
      name: 'Tapiz Yanacona',
      slug: 'tapiz-yanacona',
      description: 'Tapiz tejido con imágenes del cosmos y la naturaleza Yanacona. Elaborado en lana teñida con plantas medicinales del Putumayo. Ideal para decorar espacios.',
      price: 150000,
      stock: 5,
      images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600'],
      materials: ['Lana virgen', 'Tintes naturales de plantas'],
      technique: 'Tejido en telar vertical',
      origin: 'Puerto Caicedo, Putumayo',
      categoryId: tejidos.id,
      artesanoId: artesano3.id,
      isFeatured: true,
    },
    {
      name: 'Figura Tallada Condor',
      slug: 'figura-tallada-condor',
      description: 'Figura del cóndor tallada en madera de cedro nativo. El cóndor es símbolo sagrado del Pueblo Yanacona, mensajero entre el mundo terrenal y espiritual.',
      price: 200000,
      stock: 3,
      images: ['https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=600'],
      materials: ['Madera de cedro nativo'],
      technique: 'Talla en madera con gubias tradicionales',
      origin: 'Puerto Caicedo, Putumayo',
      categoryId: tallas.id,
      artesanoId: artesano1.id,
      isFeatured: false,
    },
    {
      name: 'Ándes Tapiz Geométrico',
      slug: 'andes-tapiz-geometrico',
      description: 'Tapiz con patrones geométricos andinos que representan los caminos del Putumayo. Tejido a mano en lana de oveja hilada localmente.',
      price: 95000,
      stock: 7,
      images: ['https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?w=600'],
      materials: ['Lana de oveja', 'Tintes vegetales'],
      technique: 'Tejido en telar de cintura',
      origin: 'Puerto Caicedo, Putumayo',
      categoryId: tejidos.id,
      artesanoId: artesano3.id,
      isFeatured: false,
    },
    {
      name: 'Canasto Palma Real',
      slug: 'canasto-palma-real',
      description: 'Canasto elaborado con fibras de palma real y bejuco del bosque amazónico. Técnica transmitida por generaciones en las comunidades indígenas del Putumayo.',
      price: 65000,
      stock: 15,
      images: ['https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600'],
      materials: ['Fibra de palma real', 'Bejuco amazónico'],
      technique: 'Trenzado a mano',
      origin: 'Puerto Caicedo, Putumayo',
      categoryId: canastos.id,
      artesanoId: artesano2.id,
      isFeatured: false,
    },
    {
      name: 'Jarrón Cerámico Pintado',
      slug: 'jarron-ceramico-pintado',
      description: 'Jarrón de cerámica pintado a mano con diseños de fauna amazónica. El jaguar, la anaconda y el tucán adornan esta pieza única de arte ancestral.',
      price: 110000,
      stock: 6,
      images: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600'],
      materials: ['Arcilla local', 'Pigmentos naturales'],
      technique: 'Modelado y pintado a mano',
      origin: 'Puerto Caicedo, Putumayo',
      categoryId: ceramica.id,
      artesanoId: artesano2.id,
      isFeatured: false,
    },
    {
      name: 'Caja Tallada con Espiral',
      slug: 'caja-tallada-espiral',
      description: 'Caja de madera tallada con la espiral sagrada del Pueblo Yanacona, símbolo de continuidad y conexión con los ancestros. Perfecta para guardar objetos preciosos.',
      price: 180000,
      stock: 4,
      images: ['https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=600'],
      materials: ['Madera de guayacán', 'Cera de abeja'],
      technique: 'Talla y pirograbado',
      origin: 'Puerto Caicedo, Putumayo',
      categoryId: tallas.id,
      artesanoId: artesano1.id,
      isFeatured: false,
    },
  ];

  for (const prod of productos) {
    try {
      await prisma.product.upsert({
        where: { slug: prod.slug },
        update: {},
        create: {
          ...prod,
          price: prod.price.toString(),
        },
      });
      console.log(`  ✓ ${prod.name}`);
    } catch (e: any) {
      console.error(`  ✗ Error en "${prod.name}":`, e.message);
    }
  }

  console.log('✅ Productos creados:', productos.length);

  // ── Dirección cliente ─────────────────────────────────────────────────
  await prisma.address.upsert({
    where: { id: 'seed-address-1' },
    update: {},
    create: {
      id: 'seed-address-1',
      userId: cliente.id,
      label: 'Casa',
      street: 'Calle 45 #23-10',
      city: 'Bogotá',
      department: 'Cundinamarca',
      postalCode: '110111',
      isDefault: true,
    },
  });

  console.log('\n🎉 Seed completado exitosamente!');
  console.log('──────────────────────────────────────────');
  console.log('👤 Admin:    admin@onel.com.co     / Admin@1234');
  console.log('🎨 Artesano: maria@onel.com.co     / Artesano@1234');
  console.log('🛒 Cliente:  cliente@onel.com.co   / Cliente@1234');
  console.log('──────────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
