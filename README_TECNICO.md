# 🚀 NovaPoint - Sistema POS Multi-Tenant

<div align="center">

![NovaPoint](https://img.shields.io/badge/NovaPoint-POS-orange?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge)
![Node](https://img.shields.io/badge/node-%3E%3D20-green?style=for-the-badge)

**Sistema empresarial de punto de venta con arquitectura multi-tenant**

</div>

---

## 📋 Índice

1. [Descripción General](#descripción-general)
2. [Stack Tecnológico](#stack-tecnológico)
3. [Arquitectura](#arquitectura)
4. [Estructura del Proyecto](#estructura-del-proyecto)
5. [Instalación](#instalación)
6. [Modelo de Datos](#modelo-de-datos)
7. [Sistema de Autenticación](#sistema-de-autenticación)
8. [Giros de Negocio](#giros-de-negocio)
9. [Módulos](#módulos)
10. [API Reference](#api-reference)
11. [Estado Global](#estado-global)
12. [Deployment](#deployment)
13. [Roadmap](#roadmap)

---

## 🎯 Descripción General

**NovaPoint** es un POS empresarial multi-tenant que permite a múltiples negocios operar independientemente desde una única plataforma.

### Características Clave

| Feature | Estado |
|---------|--------|
| Multi-Tenancy | ✅ |
| 11 Giros de Negocio | ✅ |
| Feature Gating | ✅ |
| Auth Multi-Nivel | ✅ |
| RBAC | ✅ |
| WebSockets | 🔄 |
| Offline First | 📋 |
| PWA | 📋 |

---

## 🛠 Stack Tecnológico

### Frontend
```yaml
Framework: Next.js 14 (App Router)
UI: React 18 + TypeScript 5.3
Styling: Tailwind CSS 3 + shadcn/ui
State: Zustand 4 (persistencia)
Animations: Framer Motion 11
Icons: Lucide React
```

### Backend
```yaml
Framework: NestJS 10
ORM: Prisma 5
Database: PostgreSQL 15
Cache: Redis 7 (ioredis)
API: REST + GraphQL
Real-time: Socket.IO 4
Auth: Passport + JWT
```

### DevOps
```yaml
Containers: Docker + Docker Compose
Node: >= 20.0.0
Package Manager: npm workspaces
```

---

## 🏗 Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                          CLIENTS                                 │
│   [Web App]    [Mobile PWA]    [Tablet]    [Kitchen Display]   │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                    [Load Balancer]
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
   [API Server 1]     [API Server 2]     [API Server N]
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
    [PostgreSQL]        [Redis]         [File Storage]
```

### Multi-Tenant Pattern

- **Single Database** con columna `tenantId`
- **Row-Level Security** via Prisma middleware
- **Aislamiento completo** entre negocios

---

## 📁 Estructura del Proyecto

```
PuntoDeVenta/
├── apps/
│   ├── frontend/                 # Next.js App
│   │   ├── src/
│   │   │   ├── app/              # App Router pages
│   │   │   │   ├── (auth)/       # Auth pages
│   │   │   │   └── (dashboard)/  # Dashboard pages
│   │   │   │       ├── admin/
│   │   │   │       ├── customers/
│   │   │   │       ├── home/
│   │   │   │       ├── inventory/
│   │   │   │       ├── pos/
│   │   │   │       ├── reports/
│   │   │   │       ├── restaurant/
│   │   │   │       ├── settings/
│   │   │   │       └── tickets/
│   │   │   ├── components/
│   │   │   │   ├── business-types/
│   │   │   │   ├── restaurant/
│   │   │   │   └── ui/
│   │   │   ├── store/            # Zustand stores
│   │   │   └── lib/
│   │   └── package.json
│   │
│   └── backend/                  # NestJS API
│       ├── prisma/
│       │   ├── migrations/
│       │   ├── schema.prisma
│       │   └── seed.ts
│       ├── src/
│       │   ├── auth/
│       │   ├── categories/
│       │   ├── products/
│       │   ├── sales/
│       │   ├── users/
│       │   └── main.ts
│       └── package.json
│
├── docker-compose.yml
├── docker-compose.prod.yml
└── package.json
```

---

## 🔧 Instalación

```bash
# Clonar
git clone https://github.com/your-org/novapoint.git
cd novapoint

# Instalar dependencias
npm install

# Configurar ambiente
cp apps/backend/.env.example apps/backend/.env

# Base de datos
docker-compose up -d postgres redis
npm run db:migrate
npm run db:seed

# Desarrollo
npm run dev
```

### Variables de Entorno

```env
# Backend (.env)
DATABASE_URL="postgresql://user:pass@localhost:5432/novapoint"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-secret-key-32-chars-min"
JWT_EXPIRES_IN="1d"
PORT=3001
```

---

## 🗄 Modelo de Datos

### Entidades Principales

```
MasterUser ──► MasterTenantAccess ◄── Tenant
                                         │
         ┌───────────────┬───────────────┼───────────────┐
         ▼               ▼               ▼               ▼
    TenantUser       Category        Customer        Product
         │               │               │               │
         └───────────────┴───────┬───────┴───────────────┘
                                 ▼
                              Sale ──► SaleItem
                                │
                                ▼
                             Ticket
```

### Enums

```prisma
enum BusinessType {
  restaurant, grocery, hardware, clothing, cleaning,
  electronics, stationery, beauty, bakery, pharmacy_otc, general
}

enum TenantUserRole {
  owner, manager, supervisor, cashier, inventory, waiter
}

enum PaymentMethod {
  cash, card, qr, transfer, credit
}

enum SaleStatus {
  pending, completed, cancelled, refunded
}
```

---

## 🔐 Sistema de Autenticación

### Niveles de Usuario

```
┌─────────────────────────────────────────┐
│           MASTER USERS                   │
│  Roles: superadmin, admin, support      │
│  • Acceso a múltiples tenants           │
│  • 2FA opcional                         │
│  • Switch sin re-auth                   │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│           TENANT USERS                   │
│  Roles: owner, manager, cashier, etc.   │
│  • Login: username/password o PIN       │
│  • Permisos granulares                  │
└─────────────────────────────────────────┘
```

### Permisos (RBAC)

```typescript
PERMISSIONS = {
  SALES: { CREATE, VIEW, EDIT, CANCEL, REFUND, DISCOUNT },
  INVENTORY: { VIEW, CREATE, EDIT, DELETE, STOCK_ADJUST },
  CUSTOMERS: { VIEW, CREATE, EDIT, DELETE, CREDIT },
  USERS: { VIEW, CREATE, EDIT, DELETE, ROLES },
  REPORTS: { VIEW, EXPORT, ADVANCED },
  SETTINGS: { VIEW, EDIT, BILLING },
  RESTAURANT: { TABLES, KITCHEN, RESERVATIONS, MENU }
}
```

---

## 🏪 Giros de Negocio

### 11 Tipos Soportados

| Código | Nombre | Icono | Features Clave |
|--------|--------|-------|----------------|
| `restaurant` | Restaurante | 🍽️ | tables, orders, kitchen, reservations |
| `grocery` | Abarrotes | 🛒 | barcode, expiry_dates, lot_tracking |
| `hardware` | Ferretería | 🔧 | pieces, measurements, cuts |
| `clothing` | Ropa | 👕 | sizes, colors, seasons |
| `cleaning` | Limpieza | 🧹 | bulk_sales, containers |
| `electronics` | Electrónica | 📱 | warranties, repairs, serials |
| `stationery` | Papelería | 📚 | printing, copies |
| `beauty` | Belleza | 💄 | appointments, services |
| `bakery` | Panadería | 🥖 | daily_production, special_orders |
| `pharmacy` | Farmacia | 💊 | lot_control, expiry |
| `general` | General | 🏪 | inventory, sales |

### Feature Gating

```tsx
// Componente
<FeatureGate feature="tables">
  <RestaurantTables />
</FeatureGate>

// Hook
const { hasFeature } = useFeature('reservations');

// Backend Guard
@RequireFeatures('kitchen')
@Controller('kitchen')
export class KitchenController { }
```

---

## 📦 Módulos del Sistema

### Implementados

| Módulo | Ruta | Progreso |
|--------|------|----------|
| **POS** | `/pos` | 90% |
| **Inventario** | `/inventory/*` | 85% |
| **Restaurante Pro** | `/restaurant/pro` | 95% |
| **Reportes** | `/reports/*` | 80% |
| **Clientes** | `/customers` | 75% |
| **Tickets** | `/tickets` | 70% |
| **Configuración** | `/settings` | 85% |

### Módulo Restaurante Pro

```
Submódulos:
├── Floor Manager     → Plano interactivo
├── Kitchen Display   → Pantalla KDS
├── Order Manager     → Gestión de órdenes
├── Reservations      → Sistema de reservas
├── Split Bill        → División de cuentas
└── Settings          → Configuración
```

---

## 📡 API Reference

### Endpoints Principales

```
# Auth
POST /api/v1/auth/master/login
POST /api/v1/auth/tenant/login
POST /api/v1/auth/refresh

# Products
GET    /api/v1/products
POST   /api/v1/products
GET    /api/v1/products/:id
PUT    /api/v1/products/:id
DELETE /api/v1/products/:id

# Sales
GET    /api/v1/sales
POST   /api/v1/sales
POST   /api/v1/sales/:id/refund

# Restaurant
GET  /api/v1/restaurant/tables
POST /api/v1/restaurant/orders
GET  /api/v1/restaurant/kitchen
```

### Response Format

```json
{
  "success": true,
  "data": { },
  "meta": { "page": 1, "total": 100 }
}
```

---

## 📊 Estado Global (Zustand)

### Stores

| Store | Archivo | Propósito |
|-------|---------|-----------|
| Auth | `auth-store.ts` | Autenticación básica |
| MultiAuth | `multi-auth-store.ts` | Auth multi-tenant |
| BusinessTypes | `business-types-store.ts` | Giros y features |
| Cart | `cart-store.ts` | Carrito POS |
| Inventory | `inventory-store.ts` | Productos |
| Restaurant | `restaurant-store-v2.ts` | Estado restaurante |
| Reports | `reports-store.ts` | Datos reportes |
| Settings | `settings-store.ts` | Configuración |

---

## 🚀 Deployment

### Docker Production

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Scripts

```bash
npm run dev          # Desarrollo
npm run build        # Build producción
npm run db:migrate   # Migraciones
npm run db:seed      # Datos iniciales
```

---

## 📍 Roadmap

### Q1 2026
- [ ] Offline First (Service Workers)
- [ ] PWA completa
- [ ] Sincronización offline

### Q2 2026
- [ ] App móvil nativa (React Native)
- [ ] Facturación electrónica (CFDI)
- [ ] Integraciones de pago

### Q3 2026
- [ ] Analytics avanzados
- [ ] Multi-idioma
- [ ] Marketplace de plugins

---

## 📈 Métricas del Proyecto

| Métrica | Valor |
|---------|-------|
| Páginas Frontend | 26 |
| Stores Zustand | 11 |
| Giros de Negocio | 11 |
| Features Disponibles | 31 |
| Componentes UI | 25+ |
| Tablas BD | 15+ |
| LOC estimado | 15,000+ |

---

## 🔧 Comandos Útiles

```bash
# Desarrollo
npm run dev              # Frontend + Backend
npm run dev:frontend     # Solo frontend
npm run dev:backend      # Solo backend

# Base de datos
npm run db:generate      # Generar cliente Prisma
npm run db:migrate       # Ejecutar migraciones
npm run db:seed          # Poblar datos demo
npm run db:studio        # Abrir Prisma Studio

# Docker
docker-compose up -d     # Levantar servicios
docker-compose logs -f   # Ver logs
docker-compose down      # Detener servicios
```

---

## 📄 Licencia

Propietario - Todos los derechos reservados.

---

**Versión:** 1.0.0  
**Última Actualización:** Enero 2026
