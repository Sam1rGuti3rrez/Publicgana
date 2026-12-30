# PubliGana Web

Aplicación web y API de PubliGana construida con Next.js App Router 16.5.3, React 19.2.8, TypeScript 5.9.3, Tailwind CSS 4 y Prisma ORM 7 (CLI 7.10.1, Client 7.10.0 y adaptador PostgreSQL 7.9.1), según `package-lock.json`.

## Desarrollo local

Desde este directorio:

```sh
npm ci
npm run dev
```

Configura `DATABASE_URL`, `JWT_SECRET` y, para la sesión web administrativa, `WEB_ORIGIN` según la [guía de entorno](../../docs/SETUP.md). No compartas valores reales.

## Scripts

- `npm run lint`
- `npx tsc --noEmit`
- `npm run test:leads`
- `npm run test:municipalities`
- `npm run test:location-form`
- `npm run test:register`
- `npm run test:security`
- `npm run test:authorization`
- `npm run build`

Las definiciones están en `package.json`. No hay script npm genérico `test`.

## Documentación del repositorio

- [Arquitectura](../../docs/ARCHITECTURE.md)
- [API](../../docs/API.md)
- [Base de datos y migraciones](../../docs/DATABASE.md)
- [Seguridad](../../docs/SECURITY.md)
- [Puesta en marcha](../../docs/SETUP.md)

**Base de datos:** las migraciones Flyway/Prisma y el esquema conocido tienen discrepancias pendientes. No ejecutes comandos de migración en un entorno existente sin revisar primero la guía de base de datos y confirmar el destino.
