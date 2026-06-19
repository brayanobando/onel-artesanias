# O'nel Artesanías 🌀✨
### Plataforma de comercio justo — Puerto Caicedo, Putumayo, Colombia

> *Creaciones que nacen de nuestras manos, nuestras historias y la fuerza de la naturaleza.*

---

## 🗺️ Arquitectura

```
Cliente (navegador)
       │
       ▼
┌──────────────────────────────────────┐
│   Frontend  —  Next.js 15 (App Router) │
│   React · Tailwind · Zustand · React Query │
└──────────────────────┬───────────────┘
                       │ REST / HTTPS
                       ▼
┌──────────────────────────────────────┐
│   Backend  —  NestJS (Node 20)        │
│   Auth · Productos · Pedidos · Pagos  │
└──────┬──────────────┬────────────────┘
       │              │
       ▼              ▼
 PostgreSQL         Redis
 (Prisma ORM)  (sesiones · caché · rate limit)
```

---

## 📁 Estructura de carpetas

```
onel/
├── docker-compose.yml          ← Orquesta todos los servicios
├── .env.example                ← Variables de entorno raíz
├── README.md
│
├── backend/                    ← API NestJS
│   ├── Dockerfile
│   ├── .env.example
│   ├── package.json
│   ├── nest-cli.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma       ← Modelos: User, Product, Order, Payment...
│   │   └── seed.ts             ← Datos iniciales (admin, artesanos, productos)
│   └── src/
│       ├── main.ts             ← Bootstrap + Swagger + Helmet + CORS
│       ├── app.module.ts       ← Módulo raíz + ThrottlerModule + CacheModule
│       ├── prisma/             ← PrismaService global
│       ├── auth/               ← JWT + Refresh tokens + RBAC
│       ├── users/              ← CRUD usuarios
│       ├── products/           ← Catálogo de artesanías
│       ├── categories/         ← Categorías de productos
│       ├── orders/             ← Gestión de pedidos
│       ├── payments/           ← Wompi + adaptador mock
│       ├── uploads/            ← Cloudinary + fallback local
│       ├── email/              ← Resend / Nodemailer
│       ├── reports/            ← Dashboard admin
│       └── common/             ← Guards, filtros, decoradores, interceptores
│
└── frontend/                   ← App Next.js 15
    ├── Dockerfile
    ├── .env.example
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.js
    └── src/
        ├── app/                ← App Router pages
        │   ├── layout.tsx      ← Layout raíz + Navbar + Footer + CartDrawer
        │   ├── page.tsx        ← Home (Hero + Catálogo destacado)
        │   ├── tienda/         ← Catálogo con filtros
        │   ├── producto/[id]/  ← Detalle de producto
        │   ├── carrito/        ← Página de carrito
        │   ├── checkout/       ← Checkout multi-paso
        │   ├── auth/           ← Login / Registro
        │   ├── mi-cuenta/      ← Dashboard usuario
        │   └── admin/          ← Panel administrador
        ├── components/
        │   ├── layout/         ← Navbar, Footer
        │   ├── home/           ← Hero, FeaturedProducts
        │   ├── products/       ← ProductCard, ProductGrid, ProductFilters
        │   ├── cart/           ← CartDrawer
        │   └── auth/           ← AuthModal
        ├── store/              ← Zustand: authStore, cartStore
        ├── lib/                ← api.ts (axios), utils.ts
        └── types/              ← TypeScript interfaces
```

---

## 🚀 Cómo correr el proyecto con Docker

### Requisitos previos

- Docker Desktop instalado y corriendo
- Docker Compose v2+
- Git

### Paso 1 — Clonar y configurar variables de entorno

```bash
# Copiar variables de entorno
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edita `backend/.env` con tus credenciales reales (Cloudinary, Wompi, etc.).  
El proyecto funciona sin ellas gracias a los **mocks incorporados**.

### Paso 2 — Levantar todos los servicios

```bash
docker compose up --build
```

Esto levanta:
| Servicio   | Puerto | URL                          |
|------------|--------|------------------------------|
| Frontend   | 3000   | http://localhost:3000        |
| Backend    | 3001   | http://localhost:3001/api    |
| Swagger    | 3001   | http://localhost:3001/api/docs |
| PostgreSQL | 5432   | localhost:5432               |
| Redis      | 6379   | localhost:6379               |

### Paso 3 — Ejecutar migraciones

```bash
docker compose exec backend npx prisma migrate deploy
```

### Paso 4 — Ejecutar seed (datos iniciales)

```bash
docker compose exec backend npm run seed
```

Esto crea:

| Usuario                     | Password       | Rol      |
|-----------------------------|----------------|----------|
| admin@onel.com.co           | Admin@1234     | ADMIN    |
| maria@onel.com.co           | Artesano@1234  | ARTESANO |
| luis@onel.com.co            | Artesano@1234  | ARTESANO |
| rosa@onel.com.co            | Artesano@1234  | ARTESANO |
| cliente@onel.com.co         | Cliente@1234   | CLIENTE  |

Y 8 productos artesanales de muestra.

### Paso 5 — ¡Listo!

Abre [http://localhost:3000](http://localhost:3000) 🎉

---

## 🔄 Comandos útiles

```bash
# Ver logs de un servicio
docker compose logs -f backend
docker compose logs -f frontend

# Reiniciar un servicio
docker compose restart backend

# Parar todo
docker compose down

# Parar y eliminar volúmenes (borra base de datos)
docker compose down -v

# Prisma Studio (explorador visual de BD)
docker compose exec backend npx prisma studio

# Ejecutar tests
docker compose exec backend npm test

# Abrir shell en el contenedor
docker compose exec backend sh
docker compose exec frontend sh
```

---

## 🛡️ Seguridad implementada

| Feature                | Implementación                        |
|------------------------|---------------------------------------|
| Autenticación          | JWT (15 min) + Refresh Tokens (7 días) |
| Hash contraseñas       | bcrypt (12 rounds)                    |
| Roles                  | RBAC (CLIENTE, ARTESANO, ADMIN)       |
| Rate limiting          | ThrottlerModule: 10/s, 50/10s, 200/m  |
| Headers seguros        | Helmet                                |
| CORS                   | Configurado para frontend             |
| Validación DTOs        | class-validator + class-transformer   |
| SQL injection          | Prisma ORM (queries parametrizadas)   |
| XSS                    | Helmet + validación de inputs         |

---

## 📡 Endpoints principales de la API

### Auth
```
POST   /api/auth/register         → Registrar usuario
POST   /api/auth/login            → Iniciar sesión → { accessToken, refreshToken }
POST   /api/auth/refresh          → Renovar access token
POST   /api/auth/logout           → Cerrar sesión
POST   /api/auth/forgot-password  → Solicitar reset de contraseña
POST   /api/auth/reset-password   → Cambiar contraseña con token
GET    /api/auth/me               → Obtener usuario actual
```

### Productos
```
GET    /api/products              → Listar productos (con filtros)
GET    /api/products/featured     → Productos destacados
GET    /api/products/:slug        → Detalle de producto
POST   /api/products              → Crear producto (ARTESANO/ADMIN)
PATCH  /api/products/:id          → Actualizar producto
DELETE /api/products/:id          → Eliminar producto
```

### Pedidos
```
POST   /api/orders                → Crear pedido
GET    /api/orders                → Listar pedidos
GET    /api/orders/:id            → Detalle de pedido
PATCH  /api/orders/:id/status     → Actualizar estado
PATCH  /api/orders/:id/cancel     → Cancelar pedido
```

### Pagos
```
POST   /api/payments/initiate     → Iniciar pago (Wompi o mock)
POST   /api/payments/webhook      → Webhook de Wompi
GET    /api/payments/order/:id    → Estado del pago
POST   /api/payments/:id/mock-approve → Aprobar pago (dev)
```

### Reportes (ADMIN)
```
GET    /api/reports/dashboard     → Estadísticas generales
GET    /api/reports/sales         → Ventas por período
GET    /api/reports/products      → Estadísticas de productos
GET    /api/reports/revenue       → Ingresos por período
```

📚 **Documentación completa**: [http://localhost:3001/api/docs](http://localhost:3001/api/docs) (Swagger UI)

---

## 🔧 Servicios externos — Configuración

### Cloudinary (imágenes)
1. Crear cuenta en [cloudinary.com](https://cloudinary.com) (gratis)
2. Copiar Cloud Name, API Key y API Secret
3. Editar `backend/.env`:
   ```
   CLOUDINARY_CLOUD_NAME=tu_cloud_name
   CLOUDINARY_API_KEY=tu_api_key
   CLOUDINARY_API_SECRET=tu_api_secret
   ```

### Wompi (pagos — Colombia)
1. Crear cuenta en [wompi.co](https://wompi.co)
2. Ir a Developers → API Keys (sandbox para testing)
3. Editar `backend/.env`:
   ```
   WOMPI_PUBLIC_KEY=pub_test_...
   WOMPI_PRIVATE_KEY=prv_test_...
   WOMPI_EVENTS_SECRET=...
   ```
> ⚠️ Sin estas credenciales, el sistema usa el **mock de pagos** automáticamente.

### Resend (emails)
1. Crear cuenta en [resend.com](https://resend.com) (gratis 100 emails/día)
2. Crear API Key
3. Editar `backend/.env`:
   ```
   RESEND_API_KEY=re_...
   EMAIL_FROM=noreply@tudominio.com
   ```
> ⚠️ Sin RESEND_API_KEY, usa Nodemailer con SMTP de prueba (Ethereal).

---

## 🧪 Testing

```bash
# Tests unitarios
docker compose exec backend npm test

# Tests con cobertura
docker compose exec backend npm run test:cov

# Tests e2e
docker compose exec backend npm run test:e2e
```

---

## 📊 Monitoreo

- **Logs**: Todos los requests se registran con método, URL y tiempo de respuesta
- **Sentry**: Configurar `SENTRY_DSN` en `.env` para error tracking en producción
- **Swagger**: Documentación interactiva en `/api/docs`
- **Prisma Studio**: Explorador visual de BD en puerto 5555

---

## 🚀 Deploy a producción

### Frontend → Vercel
```bash
npm install -g vercel
cd frontend && vercel --prod
```
Variables de entorno en Vercel:
- `NEXT_PUBLIC_API_URL` = URL de tu backend en Railway

### Backend → Railway
1. Conectar repositorio GitHub a Railway
2. Seleccionar directorio `backend/`
3. Agregar variables de entorno del `.env`
4. Railway detecta automáticamente NestJS

### Base de datos → Supabase o Railway PostgreSQL
- Supabase: [supabase.com](https://supabase.com) (gratis hasta 500MB)
- Railway PostgreSQL plugin

---

## 🎨 Paleta de colores

| Color       | Hex       | Uso                          |
|-------------|-----------|------------------------------|
| Dark 950    | #0d0702   | Fondo principal              |
| Dark 900    | #1a0f05   | Cards                        |
| Amber 500   | #d4751a   | Acento principal / CTA       |
| Amber 400   | #e89b3a   | Hover states                 |
| Gradient    | rainbow   | Logo, títulos destacados     |
| White       | #f5f0eb   | Texto principal              |

---

## 👥 Roles y permisos

| Acción                        | CLIENTE | ARTESANO | ADMIN |
|-------------------------------|---------|----------|-------|
| Ver productos y catálogo      | ✅       | ✅        | ✅     |
| Crear pedidos                 | ✅       | ✅        | ✅     |
| Crear/editar sus productos    | ❌       | ✅        | ✅     |
| Ver todos los pedidos         | ❌       | ❌        | ✅     |
| Gestionar usuarios            | ❌       | ❌        | ✅     |
| Ver reportes y dashboard      | ❌       | ❌        | ✅     |
| Aprobar pagos (mock)          | ❌       | ❌        | ✅     |

---

*Hecho con ❤️ para las comunidades artesanas del Putumayo colombiano.*
