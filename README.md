# NovaPoint - Sistema de Punto de Venta Inteligente

> "El futuro del retail, hoy"

## 🚀 Tecnologías

### Frontend
- **Next.js 15** (App Router) - Renderizado híbrido
- **TypeScript** - Tipado seguro
- **Tailwind CSS** - Estilos modernos
- **shadcn/ui** - Componentes accesibles
- **Zustand** - Gestión de estado
- **TanStack Query** - Gestión de datos del servidor
- **React Hook Form + Zod** - Validación de formularios
- **Framer Motion** - Animaciones fluidas

### Backend
- **NestJS** - Arquitectura modular y escalable
- **GraphQL (Apollo Server)** - API flexible
- **Prisma ORM** - Base de datos
- **PostgreSQL** - Base de datos principal
- **Redis** - Cache y sesiones
- **Socket.io** - WebSockets en tiempo real

## 📁 Estructura del Proyecto

```
novapoint/
├── apps/
│   ├── frontend/          # Next.js 15 App
│   └── backend/           # NestJS API
├── packages/
│   └── shared/            # Tipos y utilidades compartidas
├── docker/                # Configuración Docker
└── docs/                  # Documentación
```

## 🛠️ Instalación

### Requisitos
- Node.js >= 20.0.0
- PostgreSQL 15+
- Redis 7+
- pnpm (recomendado) o npm

### Desarrollo Local

```bash
# Clonar el repositorio
git clone <repo-url>
cd novapoint

# Instalar dependencias
npm install

# Configurar variables de entorno
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env.local

# Generar cliente Prisma y migrar BD
npm run db:generate
npm run db:migrate

# Iniciar desarrollo
npm run dev
```

## 🔧 Variables de Entorno

### Backend (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/novapoint"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-key"
JWT_EXPIRES_IN="7d"
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL="http://localhost:4000/graphql"
NEXT_PUBLIC_WS_URL="ws://localhost:4000"
```

## 📋 Módulos Fase 1

- ✅ Sistema de Usuarios con roles y permisos
- ✅ Gestión de Inventario básica
- ✅ Terminal de Ventas
- ✅ Sistema de Tickets

## 🎯 Tipos de Negocio Soportados

- 🏪 Abarrotes (grocery)
- 🎮 Videojuegos (gaming)
- 👕 Ropa (clothing)
- 🧸 Juguetes (toys)
- 🍬 Dulces (candy)
- 👟 Zapatos (shoes)

## 📄 Licencia

MIT License - NovaPoint 2024
