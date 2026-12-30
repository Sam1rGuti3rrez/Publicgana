# Arquitectura

## Áreas del repositorio

| Área | Responsabilidad actual | Grado de implementación |
| --- | --- | --- |
| `Publigana/publigana-next` | Landing, páginas web, Route Handlers, lógica de autenticación y persistencia con Prisma. | Web/API funcionales para registro, leads y acceso administrativo. |
| `Publigana/publigana-mobile` | Aplicación Expo/React Native, navegación, autenticación y áreas de promotor/negocio. | Autenticación conectada; varias vistas de dominio aún usan datos locales o simulados. |
| `Publigana/publigana-database` | SQL y respaldo heredados. | Fuente e historial separados; correspondencia completa con Prisma pendiente. |

No hay un workspace de paquetes en la raíz. Cada aplicación administra sus propias dependencias y scripts.

## Aplicación web: App Router y componentes

La aplicación usa el App Router de Next.js desde `Publigana/publigana-next/app` (no hay un directorio `src/`):

- `app/layout.tsx` es el layout raíz y define idioma, fuentes y estilos globales.
- `app/page.tsx` es la landing y compone componentes reutilizables de `app/components/landing/`.
- `app/admin/login/page.tsx`, `app/dashboard/page.tsx` y las rutas bajo `app/docs/` implementan las páginas web.
- `app/admin/(protected)/layout.tsx` define una verificación para las páginas que se ubiquen en ese grupo; actualmente el grupo no contiene páginas descendientes.
- `app/dashboard/page.tsx` verifica ADMIN por sí misma con `requireAdminPage()`.
- `app/api/**/route.ts` contiene los Route Handlers de la API.
- `app/lib/` concentra autenticación, autorización, acceso a Prisma y lógica de validación reutilizada.

Los componentes son Server Components por defecto. El dashboard ejecuta consultas/verificaciones en el servidor; el layout protegido contiene una verificación reutilizable, aunque aún no agrupa páginas en el árbol actual. La landing no necesita un estado global. Los módulos interactivos declaran `"use client"` donde lo requieren, por ejemplo `Contact.tsx` para su formulario, `Navbar.tsx` para interacción de navegación, `admin/login/page.tsx` para el formulario de acceso, `dashboard-shell.tsx` para la navegación del panel y `growth-chart.tsx` para el gráfico. La búsqueda y navegación de la documentación web tienen también componentes cliente.

No se encontraron hooks personalizados ni un contexto/provider global en la app Next. El estado React se mantiene localmente en los componentes cliente que lo necesitan. Los Route Handlers validan entradas y producen respuestas HTTP; la lógica compartida está en `app/lib`, y `app/lib/prisma.ts` es el punto de acceso server-side a PostgreSQL. No importes Prisma ni secretos desde componentes cliente. `next.config.ts` no añade opciones específicas actualmente.

## Landing y solicitud de leads

`app/page.tsx` compone Navbar, Hero, secciones de marketing, formulario de contacto y Footer. El formulario carga el catálogo geográfico desde `GET /api/municipios` y envía el interés a `POST /api/leads`.

Flujo del lead:

```text
Navegador -> Contact.tsx -> POST /api/leads
                         -> lead-registration.ts
                         -> validación de declaración CO y catálogo DIVIPOLA
                         -> getPrisma() / Prisma Client
                         -> PostgreSQL
```

La lógica de validación/persistencia del lead está separada del Route Handler para poder probarla con un repositorio sustituible. La localidad es opcional; no reemplaza la validación por código municipal.

## Registro y persistencia

`POST /api/auth/register` valida los datos en el servidor, exige una declaración confirmada de residencia en Colombia y un departamento/municipio compatible con el catálogo local DIVIPOLA. La contraseña se almacena como hash bcrypt. Para `negocio`, la creación de usuario y empresa se ejecuta en una transacción Prisma. No hay validación por geolocalización IP.

El código de acceso a datos se concentra en `app/lib/prisma.ts`, que instancia Prisma Client con `PrismaPg` y `@prisma/adapter-pg`. El esquema y la configuración del CLI están en `prisma/schema.prisma` y `prisma.config.ts`. La URL la proporciona `DATABASE_URL`.

## Autenticación y autorización

- Login compara la contraseña con bcrypt y emite un access token JWT (1 hora) y un refresh token (7 días).
- La cookie `publigana_admin_session` es `HttpOnly`, `SameSite=Lax` y `Secure` en producción; se emite para usuarios ADMIN cuando la solicitud proviene del `WEB_ORIGIN` confiable.
- Las páginas administrativas verifican ADMIN en el servidor. `GET /api/auth/session` y `GET /api/test/admin` requieren ADMIN; `GET /api/usuarios` requiere `USERS_LIST`, asignado a ADMIN. Estas rutas aceptan Bearer o cookie.
- `GET /api/usuarios/me` requiere `PROFILE_VIEW_OWN` y acepta Bearer o cookie; los tres roles definidos (`ADMIN`, `PROMOTOR` y `NEGOCIO`) reciben ese permiso.
- `POST /api/auth/logout` valida el origen confiable y expira la cookie. No invalida JWT emitidos.
- El registro solo permite los roles `promotor` y `negocio`; `ADMIN` no se crea mediante el registro público.
- `app/lib/authorization/permissions.ts` define permisos por rol en código, y `policies.ts` contiene reglas de propiedad. Parte de esa lógica (incluidas las reglas de propiedad) no está conectada actualmente a endpoints de dominio. No existe un catálogo de permisos en Prisma ni APIs de campañas que hagan efectivas esas reglas.

El refresh token se devuelve al cliente, pero no hay endpoint de renovación implementado en el inventario actual.

## Dashboard administrativo

`app/dashboard/page.tsx` es un Server Component protegido que obtiene conteos y actividad desde Prisma (usuarios, empresas, campañas y sorteos), calcula distribución/crecimiento y pasa los datos del gráfico a `growth-chart.tsx`. Son métricas basadas en datos almacenados; no implican que haya endpoints para administrar los dominios de campaña o sorteo.

## Aplicación móvil

Expo Router organiza las rutas bajo `src/app`; `AuthContext` administra el estado de sesión, `src/services/auth` llama a registro/login/perfil y Axios añade el token disponible. El almacenamiento usa SecureStore en plataformas nativas y `localStorage` en web.

`src/services/api.ts` configura Axios con `EXPO_PUBLIC_API_URL` si está definida; si no, usa `http://10.0.2.2:3000/api` en Android y `http://localhost:3000/api` en otras plataformas. La URL configurada debe incluir `/api`. Los servicios de campañas, empresa, promotor y usuario no constituyen una integración de dominio completa; varias pantallas usan datos de muestra o simulan acciones.

## Funcionalidad que no debe darse por integrada

- Las tarjetas, distribución de campañas, gráfico de crecimiento y actividad del dashboard se calculan desde consultas Prisma; representan datos almacenados, no capacidades de administración de campañas/sorteos.
- No se identificó una API web de gestión de campañas, pagos, sorteos, publicaciones o analítica.
- Los elementos de marketing sobre redes no demuestran publicación o conexión efectiva a proveedores de redes sociales.
- Las operaciones SQL independientes no están sincronizadas de forma demostrada con Prisma.

Consulte [API](API.md), [Base de datos](DATABASE.md), [Seguridad](SECURITY.md) y [Aplicación móvil](MOBILE.md) para detalles y limitaciones.
