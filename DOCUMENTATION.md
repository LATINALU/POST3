# NovaPoint - Sistema de Punto de Venta

## Documentación Técnica v2.0

---

## 📋 Índice

1. [Arquitectura General](#arquitectura-general)
2. [Sistema de Autenticación Multi-Tenant](#sistema-de-autenticación-multi-tenant)
3. [APIs y Endpoints](#apis-y-endpoints)
4. [Stores (Estado Global)](#stores-estado-global)
5. [Sistema de Permisos](#sistema-de-permisos)
6. [Gestión de Sucursales](#gestión-de-sucursales)
7. [Tipos de Negocio](#tipos-de-negocio)
8. [Guía de Instalación](#guía-de-instalación)

---

## Arquitectura General

### Stack Tecnológico

| Componente | Tecnología |
|------------|------------|
| Frontend | Next.js 14 (App Router) |
| UI Components | shadcn/ui + Tailwind CSS |
| Estado Global | Zustand + Persist |
| Animaciones | Framer Motion |
| Iconos | Lucide React |
| Notificaciones | React Hot Toast |

### Estructura del Proyecto

```
apps/frontend/src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Rutas de autenticación
│   │   ├── master-login/         # Login de Master Admin
│   │   ├── select-tenant/        # Selección de negocio
│   │   └── select-user/          # Selección de usuario
│   ├── (dashboard)/              # Panel principal
│   │   ├── admin/                # Administración
│   │   │   └── settings/         # Configuraciones
│   │   │       └── business-type/# Tipos de negocio
│   │   └── dashboard/            # Dashboard principal
│   └── api/                      # API Routes
│       ├── auth/                 # Autenticación
│       └── tenants/              # Gestión de tenants
├── components/                   # Componentes reutilizables
├── lib/                          # Utilidades
└── store/                        # Zustand stores
```

---

## Sistema de Autenticación Multi-Tenant

### Flujo de Autenticación

```
┌─────────────────┐
│  Master Login   │ ← Usuario administrador del sistema
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Select Tenant   │ ← Selecciona/crea negocio
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Select User    │ ← Selecciona usuario del negocio
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Dashboard     │ ← Acceso al sistema
└─────────────────┘
```

### Niveles de Acceso

| Nivel | Descripción | Permisos |
|-------|-------------|----------|
| **Master Admin** | Administrador del sistema completo | Crear/eliminar negocios, configurar tipos de negocio |
| **Owner** | Dueño del negocio | Acceso total al negocio, crear usuarios |
| **Manager** | Gerente | Ventas, inventario, clientes, reportes |
| **Supervisor** | Supervisor | Ventas, clientes, reportes limitados |
| **Cashier** | Cajero | Solo ventas |
| **Inventory** | Almacén | Solo inventario |
| **Waiter** | Mesero | Crear pedidos |

### Interfaces TypeScript

```typescript
// Tenant (Negocio)
interface Tenant {
  id: string;
  seedId: string;           // Código único de 6 caracteres (ej: XK7M2N)
  name: string;
  businessType: string;
  address?: string;
  phone?: string;
  logo?: string;
  isActive: boolean;
  activeUsers: number;
  lastAccess: Date;
  createdAt: Date;
}

// Branch (Sucursal)
interface Branch {
  id: string;
  tenantId: string;
  code: string;             // SUC001, SUC002, etc.
  name: string;
  address?: string;
  phone?: string;
  isMain: boolean;
  isActive: boolean;
  createdAt: Date;
}

// TenantUser (Usuario del Negocio)
interface TenantUser {
  id: string;
  tenantId: string;
  branchId?: string;
  username: string;
  password: string;         // En producción: hash
  fullName: string;
  email?: string;
  phone?: string;
  pin?: string;             // PIN de 6 dígitos para acceso rápido
  defaultRole: TenantUserRole;
  roles: Role[];
  permissions: string[];
  requiresPin: boolean;
  isActive: boolean;
  createdAt: Date;
}

type TenantUserRole = 'owner' | 'manager' | 'supervisor' | 'cashier' | 'inventory' | 'waiter';
```

---

## APIs y Endpoints

### Autenticación Master

#### `POST /api/auth/master/login`
Login de administrador maestro.

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "master-1",
    "username": "admin",
    "fullName": "Administrador",
    "role": "super_admin"
  },
  "requires2FA": true
}
```

#### `POST /api/auth/master/verify-2fa`
Verificación de código 2FA.

**Request:**
```json
{
  "code": "123456"
}
```

---

### Gestión de Tenants

#### `GET /api/tenants`
Obtiene lista de todos los negocios.

**Response:**
```json
[
  {
    "id": "tenant-1234567890",
    "seedId": "XK7M2N",
    "name": "Mi Restaurante",
    "businessType": "restaurant",
    "isActive": true,
    "activeUsers": 3
  }
]
```

#### `POST /api/tenants`
Crea un nuevo negocio con usuario owner.

**Request:**
```json
{
  "tenant": {
    "name": "Mi Tienda",
    "businessType": "retail",
    "address": "Calle Principal #123",
    "phone": "555-1234"
  },
  "owner": {
    "fullName": "Juan Pérez",
    "username": "juanperez",
    "password": "securepass123",
    "email": "juan@email.com"
  }
}
```

**Response:**
```json
{
  "id": "tenant-1705000000000",
  "seedId": "AB3CD5",
  "name": "Mi Tienda",
  "businessType": "retail",
  "isActive": true
}
```

#### `DELETE /api/tenants?id={tenantId}`
Elimina un negocio y todos sus datos asociados.

---

### Usuarios de Tenant

#### `GET /api/tenants/{id}/users`
Lista usuarios del negocio (sin contraseñas).

#### `POST /api/tenants/{id}/users`
Crea nuevo usuario en el negocio.

**Request:**
```json
{
  "fullName": "María García",
  "username": "maria",
  "password": "pass123456",
  "email": "maria@email.com",
  "phone": "555-5678",
  "role": "cashier",
  "requiresPin": true,
  "pin": "123456"
}
```

**Permisos automáticos por rol:**
```javascript
const rolePermissions = {
  owner: ['*'],
  manager: ['sales:*', 'inventory:*', 'customers:*', 'reports:*', 'users:view'],
  supervisor: ['sales:*', 'inventory:view', 'customers:*', 'reports:view'],
  cashier: ['sales:create', 'sales:view', 'customers:view'],
  inventory: ['inventory:*', 'reports:view'],
  waiter: ['sales:create', 'sales:view'],
};
```

---

### Sucursales

#### `GET /api/tenants/{id}/branches`
Lista sucursales del negocio.

#### `POST /api/tenants/{id}/branches`
Crea nueva sucursal.

**Request:**
```json
{
  "name": "Sucursal Norte",
  "address": "Av. Norte #456",
  "phone": "555-9999",
  "isMain": false
}
```

**Response:**
```json
{
  "id": "branch-1705000000000",
  "tenantId": "tenant-xxx",
  "code": "SUC002",
  "name": "Sucursal Norte",
  "isMain": false,
  "isActive": true
}
```

---

## Stores (Estado Global)

### multi-auth-store.ts
Gestiona autenticación multi-tenant.

```typescript
const useMultiAuthStore = create(
  persist(
    (set, get) => ({
      // Estado
      masterAuth: { isAuthenticated: false, user: null },
      tenantAuth: { tenant: null, user: null },
      tenants: [],
      
      // Acciones
      masterLogin: (username, password) => {...},
      masterLogout: () => {...},
      selectTenant: (tenantId) => {...},
      loginAsTenantUser: (userId, pin?) => {...},
      getTenantUsers: (tenantId) => {...},
      loadTenants: () => {...},
    }),
    { name: 'novapoint-multi-auth' }
  )
);
```

### business-types-store.ts
Gestiona tipos de negocio y sus configuraciones.

```typescript
interface BusinessType {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  features: string[];
  isActive: boolean;
}
```

### inventory-store.ts
Gestiona productos y categorías.

```typescript
interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  minStock: number;
  categoryId: string;
}
```

### restaurant-store.ts
Gestiona mesas, áreas, órdenes y cocina.

```typescript
interface RestaurantOrder {
  id: string;
  tableId: string;
  items: OrderItem[];
  status: 'active' | 'kitchen' | 'ready' | 'served' | 'billing' | 'paid';
  total: number;
}
```

### customers-store.ts
Gestiona clientes y sus datos.

### advanced-inventory-store.ts
Gestiona inventario avanzado con ubicaciones, proveedores y movimientos.

---

## Sistema de Permisos

### Restricciones por Rol

| Funcionalidad | Master | Owner | Manager | Supervisor | Cashier |
|---------------|--------|-------|---------|------------|---------|
| Cambiar tipo negocio | ✅ | ❌ | ❌ | ❌ | ❌ |
| Crear usuarios | ✅ | ✅ | ❌ | ❌ | ❌ |
| Ver reportes | ✅ | ✅ | ✅ | ✅ | ❌ |
| Gestionar inventario | ✅ | ✅ | ✅ | ❌ | ❌ |
| Realizar ventas | ✅ | ✅ | ✅ | ✅ | ✅ |

### Bloqueo de Tipo de Negocio

Solo Master Admin puede modificar el tipo de negocio, ya que esto afecta la facturación:

```typescript
// business-type/page.tsx
const { masterAuth } = useMultiAuthStore();
const isMasterAdmin = masterAuth.isAuthenticated && masterAuth.user?.role === 'super_admin';

if (!isMasterAdmin) {
  return <LockedBusinessTypeView />;
}
```

---

## Gestión de Sucursales

### Características

- **Creación automática:** Al crear un negocio, se crea "Sucursal Principal" (SUC001)
- **Códigos únicos:** SUC001, SUC002, SUC003...
- **Sucursal principal:** Solo una puede ser marcada como principal
- **Datos independientes:** Cada sucursal puede tener su propio inventario

### Modelo de Datos

```
Tenant (Negocio)
├── Branch (Sucursal Principal - SUC001)
│   └── Users asignados
│   └── Inventario
├── Branch (Sucursal Norte - SUC002)
│   └── Users asignados
│   └── Inventario
└── Branch (Sucursal Sur - SUC003)
    └── Users asignados
    └── Inventario
```

---

## Tipos de Negocio

### Tipos Disponibles

| Tipo | Descripción | Características |
|------|-------------|-----------------|
| `retail` | Tienda Minorista | Inventario, POS, Clientes |
| `restaurant` | Restaurante | Mesas, Cocina, Menú |
| `pharmacy` | Farmacia | Recetas, Caducidades |
| `grocery` | Abarrotería | Inventario básico |
| `hardware` | Ferretería | Unidades de medida |
| `clothing` | Ropa y Calzado | Tallas, Colores |

### Configuración Visual

```typescript
const businessTypeConfig: Record<string, BusinessTypeConfig> = {
  retail: {
    icon: Store,
    gradient: 'from-blue-500 to-indigo-600',
    color: '#3b82f6',
  },
  restaurant: {
    icon: UtensilsCrossed,
    gradient: 'from-orange-500 to-red-600',
    color: '#f97316',
  },
  // ...
};
```

---

## Guía de Instalación

### Requisitos

- Node.js 18+
- npm o yarn

### Instalación

```bash
# Clonar repositorio
git clone [url-repositorio]

# Ir al directorio
cd PuntoDeVenta

# Instalar dependencias
npm install

# Ir al frontend
cd apps/frontend

# Instalar dependencias adicionales
npm install framer-motion lucide-react

# Iniciar desarrollo
npm run dev
```

### Variables de Entorno

```env
# apps/frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Limpiar Datos Demo

Si hay datos antiguos persistidos:

```javascript
// En consola del navegador
localStorage.clear();
location.reload();
```

O ejecutar la función de limpieza:

```typescript
import { clearStorageAndReload } from '@/lib/clear-storage';
clearStorageAndReload();
```

---

## Archivos Clave

### Autenticación
- `src/store/multi-auth-store.ts` - Estado de autenticación
- `src/app/(auth)/master-login/page.tsx` - Login master
- `src/app/(auth)/select-tenant/page.tsx` - Selección de negocio
- `src/app/(auth)/select-user/page.tsx` - Selección de usuario

### APIs
- `src/app/api/auth/master/login/route.ts` - Login API
- `src/app/api/tenants/route.ts` - CRUD tenants
- `src/app/api/tenants/[id]/users/route.ts` - Usuarios por tenant
- `src/app/api/tenants/[id]/branches/route.ts` - Sucursales

### Configuración
- `src/app/(dashboard)/admin/settings/business-type/page.tsx` - Tipos de negocio

### Utilidades
- `src/lib/clear-storage.ts` - Limpieza de datos

---

## Changelog

### v2.0.0 (Enero 2026)

**Nuevas Características:**
- ✅ Sistema de autenticación multi-tenant completo
- ✅ Generación de Seed ID único por negocio
- ✅ Creación de usuario owner al crear negocio
- ✅ Gestión de usuarios con campos completos (email, teléfono, PIN)
- ✅ Sistema de sucursales/cadena de negocios
- ✅ Bloqueo de tipo de negocio para no-masters
- ✅ Limpieza automática de datos demo

**Correcciones:**
- ✅ Eliminados datos demo de todos los stores
- ✅ Corregido persistencia de datos antiguos
- ✅ Validaciones de username único por tenant

---

## Contacto y Soporte

Para soporte técnico o preguntas sobre la implementación, contactar al equipo de desarrollo.

---

*Documentación generada: Enero 2026*
*Versión del Sistema: 2.0.0*
