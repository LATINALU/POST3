# 🚀 NovaPoint - Sistema de Punto de Venta Inteligente

## Descripción General

**NovaPoint** es un sistema de punto de venta (POS) empresarial completo, diseñado con arquitectura **multi-tenant** para soportar múltiples negocios desde una única plataforma. El sistema está construido con tecnologías modernas y sigue las mejores prácticas de desarrollo de software.

---

## 📊 Resumen del Proyecto

| Aspecto | Detalle |
|---------|---------|
| **Nombre** | NovaPoint |
| **Versión** | 1.0.0 |
| **Arquitectura** | Monorepo Multi-Tenant |
| **Frontend** | Next.js 14 + React 18 + TypeScript |
| **Backend** | NestJS 10 + Prisma + PostgreSQL |
| **Estado de Gestión** | Zustand con persistencia |
| **Estilos** | Tailwind CSS + shadcn/ui |
| **Base de Datos** | PostgreSQL |
| **Caché** | Redis |
| **Tiempo Real** | Socket.IO + WebSockets |
| **API** | REST + GraphQL |

---

## 🏗️ Arquitectura del Sistema

### Estructura del Monorepo

```
PuntoDeVenta/
├── apps/
│   ├── frontend/          # Aplicación Next.js
│   │   ├── src/
│   │   │   ├── app/       # App Router (páginas)
│   │   │   ├── components/ # Componentes reutilizables
│   │   │   ├── store/     # Estado global (Zustand)
│   │   │   └── lib/       # Utilidades
│   │   └── package.json
│   │
│   └── backend/           # API NestJS
│       ├── src/
│       │   ├── auth/      # Autenticación
│       │   ├── categories/ # Categorías
│       │   ├── products/  # Productos
│       │   ├── sales/     # Ventas
│       │   ├── users/     # Usuarios
│       │   ├── tickets/   # Tickets
│       │   ├── prisma/    # Servicio Prisma
│       │   └── health/    # Health checks
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts
│       └── package.json
│
├── docker-compose.yml      # Desarrollo
├── docker-compose.prod.yml # Producción
└── package.json            # Root workspace
```

---

## 🔐 Sistema de Autenticación Multi-Nivel

### Niveles de Usuario

```
┌─────────────────────────────────────────────────────────────┐
│                    MASTER USERS                              │
│  (Administradores del Sistema - Acceso a múltiples tenants) │
├─────────────────────────────────────────────────────────────┤
│  Roles: superadmin | admin | support                        │
│  Capacidades:                                                │
│  • Gestionar múltiples negocios (tenants)                   │
│  • Acceso completo a configuración del sistema              │
│  • Cambiar entre tenants sin re-autenticación               │
│  • 2FA opcional                                              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    TENANT (Negocio)                          │
│         Cada negocio es completamente aislado                │
├─────────────────────────────────────────────────────────────┤
│  • Datos independientes                                      │
│  • Configuración propia                                      │
│  • Giro de negocio específico                               │
│  • Características habilitadas según giro                   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    TENANT USERS                              │
│           Usuarios dentro de cada negocio                    │
├─────────────────────────────────────────────────────────────┤
│  Roles: owner | manager | supervisor | cashier |            │
│         inventory | waiter                                   │
│  Capacidades según rol y permisos asignados                 │
└─────────────────────────────────────────────────────────────┘
```

### Sistema de Permisos Granular

```typescript
PERMISSIONS = {
  SALES: {
    CREATE, VIEW, EDIT, CANCEL, REFUND, EXPORT, DISCOUNT
  },
  INVENTORY: {
    VIEW, CREATE, EDIT, DELETE, STOCK_ADJUST, REPORTS
  },
  CUSTOMERS: {
    VIEW, CREATE, EDIT, DELETE, CREDIT
  },
  USERS: {
    VIEW, CREATE, EDIT, DELETE, ROLES
  },
  REPORTS: {
    VIEW, EXPORT, ADVANCED
  },
  SETTINGS: {
    VIEW, EDIT, BILLING, INTEGRATIONS
  },
  RESTAURANT: {
    TABLES, KITCHEN, RESERVATIONS, MENU
  }
}
```

---

## 🏪 Sistema de Giros de Negocio

### Giros Disponibles

| Código | Giro | Icono | Características Principales |
|--------|------|-------|----------------------------|
| `restaurant` | Restaurante / Comida | 🍽️ | Mesas, comandas, cocina, reservaciones, división de cuentas |
| `grocery` | Abarrotes / Tienda | 🛒 | Códigos de barras, caducidad, lotes, mayoreo |
| `hardware` | Ferretería | 🔧 | Piezas, medidas, cortes especiales |
| `clothing` | Ropa y Calzado | 👕 | Tallas, colores, temporadas |
| `cleaning` | Productos de Limpieza | 🧹 | Venta a granel, envases, químicos |
| `electronics` | Electrónica / Celulares | 📱 | Garantías, reparaciones, seriales |
| `stationery` | Papelería | 📚 | Impresión, copias, servicios |
| `beauty` | Belleza / Estética | 💄 | Citas, servicios, historial de clientes |
| `bakery` | Panadería / Pastelería | 🥖 | Producción diaria, pedidos especiales |
| `pharmacy` | Farmacia (OTC) | 💊 | Control de lotes, caducidad |
| `general` | Negocio General | 🏪 | Inventario básico, ventas |

### Sistema de Feature Gating

```tsx
// Componente que solo muestra si tiene la característica
<FeatureGate feature="tables" fallback={<NoAccess />}>
  <RestaurantModule />
</FeatureGate>

// Hook para verificar características
const { hasFeature } = useFeature('appointments');

// Módulos se muestran/ocultan según características del tenant
const availableModules = getAvailableModules(); // Filtrado automático
```

---

## 📦 Módulos del Sistema

### 1. Punto de Venta (POS)

**Ruta:** `/pos`

```
┌────────────────────────────────────────────────────────────┐
│                    PUNTO DE VENTA                           │
├────────────────────────────────────────────────────────────┤
│  Funcionalidades:                                           │
│  • Búsqueda rápida de productos                            │
│  • Escaneo de códigos de barras                            │
│  • Carrito de compras con cantidades                       │
│  • Múltiples métodos de pago                               │
│  • Aplicación de descuentos                                │
│  • Propinas (restaurantes)                                 │
│  • Impresión de tickets                                    │
│  • Cliente asociado a venta                                │
│  • Historial de ventas del día                             │
└────────────────────────────────────────────────────────────┘
```

**Métodos de Pago:**
- 💵 Efectivo (con cálculo de cambio)
- 💳 Tarjeta (crédito/débito)
- 📱 QR / Código
- 🏦 Transferencia bancaria
- 📝 Crédito (clientes registrados)

---

### 2. Inventario Avanzado

**Rutas:**
- `/inventory` - Dashboard principal
- `/inventory/add` - Agregar productos
- `/inventory/scanner` - Escáner de códigos
- `/inventory/movements` - Movimientos de stock
- `/inventory/locations` - Ubicaciones
- `/inventory/advanced` - Gestión avanzada

```
┌────────────────────────────────────────────────────────────┐
│                  INVENTARIO AVANZADO                        │
├────────────────────────────────────────────────────────────┤
│  Gestión de Productos:                                      │
│  • SKU y código de barras                                   │
│  • Categorías jerárquicas                                   │
│  • Precio de venta y costo                                  │
│  • Stock mínimo con alertas                                 │
│  • Imágenes de productos                                    │
│  • Datos específicos por giro                               │
│                                                             │
│  Control de Stock:                                          │
│  • Movimientos: entrada, salida, ajuste, transferencia     │
│  • Múltiples ubicaciones/almacenes                          │
│  • Trazabilidad por lotes                                   │
│  • Control de caducidad                                     │
│  • Alertas de stock bajo                                    │
│                                                             │
│  Herramientas:                                              │
│  • Escáner con cámara del dispositivo                      │
│  • Importación/exportación masiva                          │
│  • Conteo de inventario                                     │
│  • Reportes de rotación                                     │
└────────────────────────────────────────────────────────────┘
```

---

### 3. Módulo Restaurante V2

**Rutas:**
- `/restaurant/v2` - Dashboard de mesas
- `/restaurant/v2/order` - Toma de órdenes
- `/restaurant/v2/kitchen` - Pantalla de cocina (KDS)
- `/restaurant/v2/billing` - Cobranza

```
┌────────────────────────────────────────────────────────────┐
│                 MÓDULO RESTAURANTE V2                       │
├────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   MESAS    │  │   ÓRDENES   │  │   COCINA   │         │
│  │  Dashboard │→ │  Comandas   │→ │    KDS     │         │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
│         │                                  │                │
│         ▼                                  ▼                │
│  ┌─────────────┐                   ┌─────────────┐        │
│  │ COBRANZA   │                   │  SERVICIO  │         │
│  │   Pago     │←──────────────────│   Entrega  │         │
│  └─────────────┘                   └─────────────┘        │
│                                                             │
├────────────────────────────────────────────────────────────┤
│  Dashboard de Mesas:                                        │
│  • Grid visual con estado de mesas                         │
│  • Filtros por área (Sala, Terraza, VIP, Bar)             │
│  • Estadísticas en tiempo real                             │
│  • Creación rápida de órdenes                              │
│                                                             │
│  Toma de Órdenes:                                          │
│  • Menú categorizado (8 categorías, 25+ productos)        │
│  • Sistema de modificadores                                 │
│  • Instrucciones especiales                                │
│  • Envío a cocina por zonas                                │
│                                                             │
│  Pantalla de Cocina (KDS):                                 │
│  • Tickets por zona de preparación                         │
│  • Control de tiempos                                       │
│  • Estados: Pendiente → Preparando → Listo                 │
│  • Alertas de órdenes urgentes                             │
│                                                             │
│  Cobranza:                                                  │
│  • Propinas configurables (0%, 10%, 15%, 20%)             │
│  • Descuentos                                               │
│  • División de cuentas                                      │
│  • Múltiples métodos de pago                               │
│  • Pre-cuenta e impresión                                  │
└────────────────────────────────────────────────────────────┘
```

**Zonas de Preparación:**
- 🍳 Cocina - Platos principales
- 🔥 Parrilla - Carnes y asados
- 🍸 Bar - Bebidas y cócteles
- 🍰 Postres - Dulces y postres

**Estados de Mesa:**
- 🟢 Disponible
- 🔴 Ocupada
- 🟡 Reservada
- 🔵 En limpieza

---

### 4. Reportes y Análisis

**Rutas:**
- `/reports` - Dashboard de reportes
- `/reports/realtime` - Monitor en tiempo real
- `/reports/products` - Análisis de productos
- `/reports/categories` - Análisis de categorías
- `/reports/employees` - Desempeño de empleados
- `/reports/builder` - Constructor de reportes

```
┌────────────────────────────────────────────────────────────┐
│                    REPORTES Y ANÁLISIS                      │
├────────────────────────────────────────────────────────────┤
│  Dashboard Principal:                                       │
│  • Ventas del día/semana/mes                               │
│  • Comparativas con períodos anteriores                    │
│  • Top productos y categorías                               │
│  • Gráficos interactivos                                   │
│                                                             │
│  Monitor en Tiempo Real:                                   │
│  • Ventas activas                                          │
│  • Actualización cada 30 segundos                          │
│  • Alertas y notificaciones                                │
│                                                             │
│  Análisis de Productos:                                    │
│  • Productos más vendidos                                   │
│  • Márgenes de ganancia                                     │
│  • Rotación de inventario                                   │
│  • Productos sin movimiento                                 │
│                                                             │
│  Desempeño de Empleados:                                   │
│  • Ventas por empleado                                      │
│  • Ticket promedio                                          │
│  • Horas trabajadas                                         │
│                                                             │
│  Constructor de Reportes:                                   │
│  • Reportes personalizados                                  │
│  • Filtros avanzados                                        │
│  • Exportación (PDF, Excel, CSV)                           │
└────────────────────────────────────────────────────────────┘
```

---

### 5. Gestión de Clientes

**Ruta:** `/customers`

```
┌────────────────────────────────────────────────────────────┐
│                   GESTIÓN DE CLIENTES                       │
├────────────────────────────────────────────────────────────┤
│  Información del Cliente:                                   │
│  • Datos de contacto                                        │
│  • RFC/ID fiscal                                            │
│  • Dirección                                                │
│  • Etiquetas personalizadas                                │
│  • Notas                                                    │
│                                                             │
│  Sistema de Crédito:                                       │
│  • Límite de crédito configurable                          │
│  • Balance actual                                           │
│  • Historial de pagos                                       │
│                                                             │
│  Historial:                                                 │
│  • Total de compras                                         │
│  • Número de transacciones                                  │
│  • Productos favoritos                                      │
│                                                             │
│  Programa de Puntos:                                       │
│  • Acumulación automática                                   │
│  • Canje de puntos                                          │
│  • Niveles de cliente                                       │
└────────────────────────────────────────────────────────────┘
```

---

### 6. Tickets y Facturación

**Ruta:** `/tickets`

```
┌────────────────────────────────────────────────────────────┐
│                  TICKETS Y FACTURACIÓN                      │
├────────────────────────────────────────────────────────────┤
│  Generación de Tickets:                                    │
│  • Formato térmico (58mm, 80mm)                            │
│  • Logo del negocio                                         │
│  • Código QR de verificación                               │
│  • Desglose de productos                                    │
│  • Impuestos y totales                                      │
│                                                             │
│  Opciones de Envío:                                        │
│  • Impresión directa                                        │
│  • Envío por email                                          │
│  • Descarga PDF                                             │
│  • WhatsApp (integración)                                   │
│                                                             │
│  Historial:                                                 │
│  • Búsqueda por número de ticket                           │
│  • Filtros por fecha y cajero                              │
│  • Reimpresión                                              │
│  • Cancelaciones y devoluciones                            │
└────────────────────────────────────────────────────────────┘
```

---

### 7. Configuración del Sistema

**Ruta:** `/settings`

```
┌────────────────────────────────────────────────────────────┐
│                    CONFIGURACIÓN                            │
├────────────────────────────────────────────────────────────┤
│  Datos del Negocio:                                        │
│  • Nombre y logo                                            │
│  • Dirección y contacto                                     │
│  • RFC/ID fiscal                                            │
│                                                             │
│  Configuración de Ventas:                                  │
│  • Impuesto predeterminado (IVA)                           │
│  • Moneda                                                   │
│  • Formato de ticket                                        │
│  • Numeración de ventas                                     │
│                                                             │
│  Configuración de Inventario:                              │
│  • Alertas de stock bajo                                    │
│  • Método de costeo                                         │
│  • Ubicaciones                                              │
│                                                             │
│  Apariencia:                                               │
│  • Tema (claro/oscuro)                                      │
│  • Colores personalizados                                   │
│  • Idioma                                                   │
└────────────────────────────────────────────────────────────┘
```

---

### 8. Panel de Administración (Master)

**Rutas:**
- `/admin/business-types` - Dashboard de giros
- `/admin/settings/business-type` - Configurar giro del negocio

```
┌────────────────────────────────────────────────────────────┐
│              PANEL DE ADMINISTRACIÓN MASTER                 │
├────────────────────────────────────────────────────────────┤
│  Dashboard de Giros:                                       │
│  • Estadísticas por tipo de negocio                        │
│  • Distribución de tenants                                  │
│  • Características más utilizadas                          │
│  • Lista de todos los negocios                             │
│                                                             │
│  Gestión de Tenant:                                        │
│  • Selección de giro de negocio                            │
│  • Personalización de características                      │
│  • Categorías predeterminadas                              │
│  • Configuración específica                                │
│                                                             │
│  Monitoreo:                                                │
│  • Negocios activos/inactivos                              │
│  • Uso de características                                   │
│  • Métricas de sistema                                      │
└────────────────────────────────────────────────────────────┘
```

---

## 🗄️ Modelo de Base de Datos

### Diagrama de Entidades Principales

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ MasterUser   │────▶│MasterTenant  │◀────│   Tenant     │
│              │     │   Access     │     │              │
└──────────────┘     └──────────────┘     └──────┬───────┘
                                                 │
         ┌───────────────────────────────────────┼───────────────────────────────────────┐
         │                                       │                                       │
         ▼                                       ▼                                       ▼
┌──────────────┐                        ┌──────────────┐                        ┌──────────────┐
│  TenantUser  │                        │   Category   │                        │   Customer   │
│              │                        │              │                        │              │
└──────┬───────┘                        └──────┬───────┘                        └──────┬───────┘
       │                                       │                                       │
       │                                       ▼                                       │
       │                               ┌──────────────┐                                │
       │                               │   Product    │                                │
       │                               │              │                                │
       │                               └──────┬───────┘                                │
       │                                      │                                        │
       │              ┌───────────────────────┼───────────────────────┐                │
       │              │                       │                       │                │
       ▼              ▼                       ▼                       ▼                ▼
┌──────────────┐  ┌──────────────┐    ┌──────────────┐     ┌──────────────┐    ┌──────────────┐
│    Sale      │──│  SaleItem    │    │StockMovement │     │    Ticket    │    │  (Ventas)    │
│              │  │              │    │              │     │              │    │              │
└──────────────┘  └──────────────┘    └──────────────┘     └──────────────┘    └──────────────┘
```

### Tablas Principales

| Tabla | Descripción | Relaciones |
|-------|-------------|------------|
| `tenants` | Negocios registrados | → users, products, sales, categories |
| `master_users` | Administradores del sistema | → tenant_access |
| `master_tenant_access` | Permisos de admin por tenant | ← master_users, tenants |
| `tenant_users` | Usuarios de cada negocio | → tenant, roles, sales |
| `tenant_roles` | Roles personalizados | → permissions |
| `categories` | Categorías de productos (jerárquicas) | → products, parent |
| `products` | Catálogo de productos | → category, sale_items, stock |
| `sales` | Transacciones de venta | → items, user, customer, ticket |
| `sale_items` | Líneas de cada venta | → sale, product |
| `customers` | Clientes registrados | → sales |
| `tickets` | Tickets de venta | → sale |
| `stock_movements` | Historial de movimientos | → product |
| `sessions` | Sesiones activas | → user |
| `login_audit` | Auditoría de accesos | → user |

### Tablas de Giros de Negocio

| Tabla | Descripción |
|-------|-------------|
| `business_types` | Definición de giros (11 tipos) |
| `default_categories` | Categorías predeterminadas por giro |
| `available_features` | Características disponibles (31 features) |

---

## 🔧 Stack Tecnológico

### Frontend

| Tecnología | Versión | Uso |
|------------|---------|-----|
| Next.js | 14.x | Framework React con App Router |
| React | 18.x | Biblioteca UI |
| TypeScript | 5.x | Tipado estático |
| Tailwind CSS | 3.x | Estilos utilitarios |
| shadcn/ui | Latest | Componentes UI |
| Zustand | 4.x | Estado global con persistencia |
| Framer Motion | 11.x | Animaciones |
| Lucide React | Latest | Iconos |
| React Hot Toast | 2.x | Notificaciones |

### Backend

| Tecnología | Versión | Uso |
|------------|---------|-----|
| NestJS | 10.x | Framework backend |
| Prisma | 5.x | ORM |
| PostgreSQL | 15.x | Base de datos principal |
| Redis | 7.x | Caché y sesiones |
| Socket.IO | 4.x | Comunicación en tiempo real |
| GraphQL | 16.x | API alternativa |
| Passport | 0.7.x | Autenticación |
| JWT | - | Tokens de sesión |
| bcryptjs | 2.x | Hash de contraseñas |

### DevOps

| Tecnología | Uso |
|------------|-----|
| Docker | Contenedores |
| Docker Compose | Orquestación local |
| Node.js 20+ | Runtime |
| npm Workspaces | Monorepo |

---

## 📁 Stores de Zustand

### Stores Implementados

| Store | Archivo | Propósito |
|-------|---------|-----------|
| Auth | `auth-store.ts` | Autenticación básica |
| Multi-Auth | `multi-auth-store.ts` | Autenticación multi-tenant completa |
| Cart | `cart-store.ts` | Carrito de compras POS |
| Inventory | `inventory-store.ts` | Inventario básico |
| Advanced Inventory | `advanced-inventory-store.ts` | Inventario avanzado con ubicaciones |
| Customers | `customers-store.ts` | Gestión de clientes |
| Reports | `reports-store.ts` | Datos de reportes |
| Settings | `settings-store.ts` | Configuración del sistema |
| Restaurant | `restaurant-store.ts` | Módulo restaurante v1 |
| Restaurant V2 | `restaurant-store-v2.ts` | Módulo restaurante completo |
| Business Types | `business-types-store.ts` | Giros y características |

---

## 🎨 Componentes UI

### Componentes Base (shadcn/ui)

- `Avatar` - Avatares de usuario
- `Badge` - Etiquetas y estados
- `Button` - Botones con variantes
- `Card` - Contenedores de contenido
- `Dialog` - Modales
- `Dropdown Menu` - Menús desplegables
- `Input` - Campos de texto
- `Label` - Etiquetas de formulario
- `Progress` - Barras de progreso
- `Scroll Area` - Áreas con scroll
- `Select` - Selectores
- `Separator` - Divisores
- `Textarea` - Áreas de texto

### Componentes de Negocio

- `BusinessTypeSelector` - Selector de giros
- `FeaturesManagerModal` - Gestor de características
- `FeatureGate` - Condicional por features
- `DashboardLayout` - Layout principal
- `Sidebar` - Navegación lateral

---

## 🚀 Comandos del Proyecto

### Desarrollo

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo (frontend + backend)
npm run dev

# Solo frontend
npm run dev:frontend

# Solo backend
npm run dev:backend
```

### Base de Datos

```bash
# Generar cliente Prisma
npm run db:generate

# Ejecutar migraciones
npm run db:migrate

# Poblar datos de prueba
npm run db:seed

# Abrir Prisma Studio
npm run db:studio --workspace=@novapoint/backend
```

### Producción

```bash
# Construir todo
npm run build

# Ejecutar con Docker
docker-compose up -d

# Producción con Docker
docker-compose -f docker-compose.prod.yml up -d
```

---

## 📊 Métricas del Proyecto

### Líneas de Código Aproximadas

| Componente | Líneas |
|------------|--------|
| Stores (Zustand) | ~3,500 |
| Páginas Frontend | ~5,000 |
| Componentes UI | ~1,500 |
| Schema Prisma | ~420 |
| SQL Migrations | ~250 |
| **Total Aproximado** | **~10,500+** |

### Páginas Implementadas

- **26 páginas** en el dashboard
- **4 módulos principales** (POS, Inventario, Restaurante, Reportes)
- **11 giros de negocio** soportados
- **31 características** disponibles

---

## 🔜 Próximos Pasos

1. **Backend Services** - Implementar servicios NestJS para business types
2. **API Endpoints** - Completar endpoints REST/GraphQL
3. **WebSockets** - Actualización en tiempo real de cocina
4. **Integrations** - Facturación electrónica (CFDI)
5. **Mobile** - App nativa con React Native
6. **Analytics** - Dashboard de análisis avanzado

---

## 📝 Notas de Desarrollo

### Convenciones

- **Nomenclatura:** camelCase para variables, PascalCase para componentes
- **Archivos:** kebab-case para archivos y carpetas
- **Commits:** Conventional Commits (feat:, fix:, docs:, etc.)
- **Branches:** feature/, bugfix/, hotfix/

### Patrones Utilizados

- **Repository Pattern** - Acceso a datos
- **Service Layer** - Lógica de negocio
- **Guard Pattern** - Protección de rutas
- **Store Pattern** - Estado global
- **Composition** - Componentes reutilizables

---

**Versión del Documento:** 1.0  
**Última Actualización:** Enero 2026  
**Autor:** Sistema NovaPoint
