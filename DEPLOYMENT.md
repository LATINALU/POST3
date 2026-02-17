# 🚀 NovaPoint - Guía de Deployment en Coolify

## Requisitos Previos

- Servidor VPS con Coolify v4 instalado (IP: `147.93.191.92`)
- Dominio configurado con registros DNS apuntando a tu servidor
- Repositorio Git accesible (GitHub, GitLab, etc.)

---

## 📋 Paso 1: Configuración DNS

Configura los siguientes registros DNS en tu proveedor de dominios:

| Tipo | Host | Valor | TTL |
|------|------|-------|-----|
| A | @ | 147.93.191.92 | 3600 |
| A | * | 147.93.191.92 | 3600 |
| A | api.novapoint | 147.93.191.92 | 3600 |
| A | novapoint | 147.93.191.92 | 3600 |

---

## 📋 Paso 2: Acceder a Coolify

1. Abre tu navegador y ve a: `http://147.93.191.92:8000`
2. Registra tu cuenta de administrador (primera vez)
3. Configura tu servidor como "localhost" en Coolify

---

## 📋 Paso 3: Crear Proyecto en Coolify

### Opción A: Deploy con Docker Compose (Recomendado)

1. En Coolify Dashboard → **Projects** → **+ Add**
2. Nombra el proyecto: `NovaPoint`
3. Click en **+ New Resource** → **Docker Compose**
4. Selecciona tu repositorio Git
5. Configura:
   - **Docker Compose Location**: `docker-compose.prod.yml`
   - **Build Pack**: Docker Compose

### Opción B: Deploy de Servicios Individuales

#### 3.1 Crear Base de Datos PostgreSQL

1. **+ New Resource** → **Database** → **PostgreSQL**
2. Configuración:
   - **Name**: `novapoint-db`
   - **Database**: `novapoint`
   - **Username**: `novapoint`
   - **Password**: (genera una segura)

#### 3.2 Crear Redis

1. **+ New Resource** → **Database** → **Redis**
2. Configuración:
   - **Name**: `novapoint-redis`

#### 3.3 Deploy Backend

1. **+ New Resource** → **Application** → **Docker**
2. Conecta tu repositorio Git
3. Configuración:
   - **Name**: `novapoint-backend`
   - **Dockerfile Location**: `apps/backend/Dockerfile`
   - **Base Directory**: `/`
   - **Port**: `4000`
   - **Domain**: `api.novapoint.tudominio.com`

4. **Environment Variables**:
```env
DATABASE_URL=postgresql://novapoint:PASSWORD@novapoint-db:5432/novapoint?schema=public
REDIS_URL=redis://novapoint-redis:6379
JWT_SECRET=tu-secreto-super-seguro-minimo-32-caracteres
JWT_EXPIRES_IN=7d
PORT=4000
NODE_ENV=production
FRONTEND_URL=https://novapoint.tudominio.com
```

#### 3.4 Deploy Frontend

1. **+ New Resource** → **Application** → **Docker**
2. Conecta el mismo repositorio
3. Configuración:
   - **Name**: `novapoint-frontend`
   - **Dockerfile Location**: `apps/frontend/Dockerfile`
   - **Base Directory**: `/`
   - **Port**: `3000`
   - **Domain**: `novapoint.tudominio.com`

4. **Build Arguments** (importante para Next.js):
```env
NEXT_PUBLIC_API_URL=https://api.novapoint.tudominio.com/graphql
NEXT_PUBLIC_WS_URL=wss://api.novapoint.tudominio.com
NEXT_PUBLIC_APP_NAME=NovaPoint
```

---

## 📋 Paso 4: Ejecutar Migraciones de Base de Datos

Después del primer deploy, ejecuta las migraciones:

### Desde Coolify Terminal (Backend Container):

```bash
npx prisma migrate deploy
npx prisma db seed  # Opcional: datos iniciales
```

### O usando el perfil de migraciones:

```bash
docker compose -f docker-compose.prod.yml --profile migrations up migrations
```

---

## 📋 Paso 5: Configurar SSL/HTTPS

Coolify configura automáticamente certificados SSL con Let's Encrypt.

1. Ve a la configuración de cada aplicación
2. Asegúrate de que el dominio esté configurado
3. Habilita **HTTPS** y **Force HTTPS**
4. Coolify generará el certificado automáticamente

---

## 🔧 Configuración Avanzada

### Health Checks

Los Dockerfiles incluyen health checks. En Coolify:

- **Backend Health Check**: `http://localhost:4000/health`
- **Frontend Health Check**: `http://localhost:3000`

### Recursos Recomendados

| Servicio | RAM | CPU |
|----------|-----|-----|
| PostgreSQL | 512MB | 0.5 |
| Redis | 256MB | 0.25 |
| Backend | 512MB | 0.5 |
| Frontend | 256MB | 0.25 |

### Backups

Configura backups automáticos en Coolify:

1. Ve a **Settings** → **Backup**
2. Configura S3 o almacenamiento local
3. Programa backups de PostgreSQL

---

## 🐛 Troubleshooting

### Los contenedores no inician

```bash
# Ver logs en Coolify o via SSH:
docker logs novapoint-backend
docker logs novapoint-frontend
```

### Error de conexión a base de datos

1. Verifica que PostgreSQL esté healthy
2. Verifica la variable `DATABASE_URL`
3. Asegúrate de que los servicios estén en la misma red

### Error de build de Next.js

1. Verifica que `output: 'standalone'` esté en `next.config.ts`
2. Asegúrate de que las Build Arguments estén configuradas
3. Revisa los logs de build en Coolify

### WebSocket no conecta

1. Verifica que el puerto 4000 esté expuesto
2. Configura el proxy correctamente para WebSockets
3. Usa `wss://` en producción con HTTPS

---

## 📁 Estructura de Archivos de Deploy

```
PuntoDeVenta/
├── docker-compose.yml          # Desarrollo local
├── docker-compose.prod.yml     # Producción (Coolify)
├── .env.production.example     # Template de variables
├── DEPLOYMENT.md               # Esta guía
├── apps/
│   ├── backend/
│   │   ├── Dockerfile          # Multi-stage optimizado
│   │   └── prisma/
│   │       └── schema.prisma
│   └── frontend/
│       ├── Dockerfile          # Multi-stage optimizado
│       └── next.config.ts      # output: standalone
```

---

## ✅ Checklist de Deploy

- [ ] DNS configurado correctamente
- [ ] Coolify accesible en puerto 8000
- [ ] PostgreSQL creado y healthy
- [ ] Redis creado y healthy
- [ ] Backend desplegado con variables de entorno
- [ ] Frontend desplegado con build args
- [ ] Migraciones ejecutadas
- [ ] SSL/HTTPS habilitado
- [ ] Health checks funcionando
- [ ] Backups configurados

---

## 🔐 Seguridad Post-Deploy

1. **Cambiar JWT_SECRET** a un valor aleatorio largo
2. **Rotar contraseñas** de base de datos
3. **Configurar rate limiting** en Coolify/Proxy
4. **Habilitar fail2ban** en el servidor
5. **Mantener actualizados** los contenedores base

---

**¿Problemas?** Revisa los logs en el dashboard de Coolify o conéctate por SSH al servidor.
