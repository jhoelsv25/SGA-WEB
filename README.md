# SGA-WEB — Frontend del Sistema de Gestión Académica

Aplicación web del **Sistema de Gestión Académica (SGA)**, construida con **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4** y **shadcn/ui**.

## Stack principal

- **Framework**: Next.js 16 (salida `standalone` para Docker) + React 19
- **UI y estilos**: Tailwind CSS v4, shadcn/ui, Radix UI, Hugeicons, Motion, Recharts
- **Estado servidor y tablas**: TanStack Query v5 + TanStack Table v8 (paginación por cursor)
- **Formularios y validación**: React Hook Form + Zod v4
- **Comunicación con API**: Axios (cookies HttpOnly + header `x-anio-academico-id`) y `socket.io-client` para tiempo real

## Requisitos previos

- **Bun 1.3+** (gestor configurado en `packageManager`)
- Backend `sga-api` en ejecución

## Instalación y configuración local

```bash
bun install
cp .env.example .env.local
```

Configura en `.env.local` la URL del backend:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

## Comandos principales

```bash
# Servidor de desarrollo (puerto 3001)
bun run dev

# Build de producción
bun run build

# Ejecutar build de producción
bun run start

# Verificación de tipos, linter y formato
bun run typecheck
bun run lint
bun run lint:fix
bun run format
```

## Estructura del proyecto

```text
sga-web/
├── app/                   # Rutas Next.js App Router (layouts, páginas y grupos de rutas)
├── features/              # Módulos de negocio (components, hooks, services, types, schemas)
├── components/            # Componentes UI reutilizables (shadcn/ui, DataTable, layouts)
├── providers/             # Contextos globales (QueryClient, tema, sesión, año lectivo)
├── hooks/                 # Hooks compartidos
├── lib/                   # Cliente HTTP (Axios), utilidades y helpers
├── config/                # Configuración de navegación y constantes globales
└── public/                # Recursos estáticos públicos
```

## Despliegue en producción

El despliegue con Docker se gestiona desde la raíz del monorepo (`../docker-compose.yml` y `../deploy.sh`):

```bash
./deploy.sh web   # Reconstruir y desplegar solo el frontend
./deploy.sh all   # Desplegar todo el stack
```
