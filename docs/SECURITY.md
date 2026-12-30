# Seguridad: comportamiento y pendientes

Este documento resume controles visibles en el código; no es una auditoría de penetración ni certifica la configuración desplegada.

## Variables y secretos

| Variable | Uso confirmado |
| --- | --- |
| `DATABASE_URL` | Conexión Prisma/pg desde el servidor y configuración CLI. |
| `JWT_SECRET` | Firma y verificación de JWT. |
| `WEB_ORIGIN` | Origen confiable para emitir y cerrar la cookie administrativa. Se recomienda configurarla explícitamente; si falta en producción, el código compara el origen de la solicitud con el host recibido bajo HTTPS. |
| `EXPO_PUBLIC_API_URL` | URL base opcional del cliente móvil; se incorpora al bundle y no debe contener secretos. |

`DATABASE_URL`, `JWT_SECRET` y `WEB_ORIGIN` son configuración del servidor web: no las expongas con prefijo `EXPO_PUBLIC_` ni dentro del cliente. No se encontró uso de variables `NEXT_PUBLIC_*` en el código web inspeccionado. Para desarrollo móvil, `EXPO_PUBLIC_API_URL` se configura en `Publigana/publigana-mobile/.env`, debe incluir `/api` y puede usar una dirección HTTP local; en producción debe apuntar al dominio HTTPS de la API. Expo incorpora las variables `EXPO_PUBLIC_*` al cliente, por lo que son públicas. El `.env` local está ignorado por Git. No hay un `.env.example` activo.

## Autenticación y autorización implementadas

- `POST /api/auth/login` comprueba bcrypt y devuelve access JWT de una hora y refresh JWT de siete días. No existe endpoint de refresh ni revocación de tokens.
- La sesión web ADMIN usa la cookie `publigana_admin_session` con `HttpOnly`, `SameSite=Lax` y `Secure` en producción. El login solo la emite para rol ADMIN desde origen confiable (`WEB_ORIGIN`); el logout también valida origen y expira la cookie.
- La API extrae el token de `Authorization: Bearer` o de la cookie `publigana_admin_session`. Las páginas administrativas verifican ADMIN en el servidor; `/api/auth/session` y `/api/test/admin` exigen ADMIN, y `/api/usuarios` aplica el permiso `USERS_LIST` (solo ADMIN).
- `/api/usuarios/me` aplica `PROFILE_VIEW_OWN` a una cuenta activa. El permiso se asigna a los tres roles definidos: `ADMIN`, `PROMOTOR` y `NEGOCIO`.
- Registro público admite `promotor` y `negocio`; el registro no crea cuentas ADMIN.
- `app/lib/authorization/permissions.ts` contiene la matriz de permisos: ADMIN tiene permisos administrativos y de plataforma; PROMOTOR tiene perfil/datos propios, campañas públicas, participaciones y evidencias propias; NEGOCIO tiene perfil/datos propios, campañas públicas y campañas propias. `policies.ts` incluye políticas de propiedad de recursos, empresa y campaña.
- Esta matriz vive en código, no en Prisma. Los handlers actuales aplican permisos para usuarios y rol ADMIN para administración; las políticas de propiedad no están enlazadas a rutas de campañas/empresas, pues esas APIs no están presentes. No inferir que las operaciones descritas en la matriz estén disponibles.
- `Rol.nombre` es texto, no enum. El helper normaliza mayúsculas/minúsculas y valida contra los roles autenticables.

## Validación geográfica y datos

El registro y `POST /api/leads` exigen `countryCode` CO, confirmación explícita de residencia y código de municipio/departamento consistente con el catálogo DIVIPOLA versionado. El servidor no usa IP como prueba de residencia. La localidad adicional es opcional. Las columnas geográficas son nullable en el esquema/migraciones para conservar compatibilidad con filas previas; el requisito se aplica en los flujos de alta.

Las restricciones CHECK en migraciones limitan los códigos cuando no son NULL. El estado actual de las restricciones de la base productiva no se consultó durante esta actualización.

## Pendientes/riesgos respaldados por el código

- `GET /api/usuarios` ahora exige ADMIN, pero devuelve datos de contacto a administradores; mantener el acceso limitado y revisar minimización según necesidades.
- El login registra eventos de diagnóstico (por ejemplo, si el usuario existe, está activo o la comparación bcrypt coincide) y un hash truncado de la identidad de base de datos. El código inspeccionado no registra el correo, la contraseña ni su hash; conviene retirar o reducir estos diagnósticos cuando ya no se necesiten.
- `prisma/seed.ts` contiene una credencial fija para una cuenta ADMIN de desarrollo y escribe mediante upsert. No ejecutarlo en una base compartida/producción; migrar a un bootstrap seguro y rotar cualquier credencial expuesta.
- Se devuelve refresh token, pero no hay endpoint de renovación ni revocación. El logout web solo expira la cookie del navegador.
- CORS se configura por algunas rutas y no se identificó una política global. Leads usa origen `*`; login/registro usan origen de desarrollo codificado.
- El valor predeterminado de la URL móvil usa HTTP y está pensado para desarrollo local. El cliente sí permite configurarla por entorno con `EXPO_PUBLIC_API_URL`; la aplicación no valida que una URL de producción use HTTPS, por lo que debe configurarse así en el despliegue.
- No se identificaron controles de rate limiting en estos handlers.
- La historia Prisma y el estado real de la base no están reconciliados/validados actualmente; véase [Base de datos](DATABASE.md).

No se ha ejecutado un nuevo `npm audit` en esta actualización. Los resultados de auditorías antiguas no se consideran actuales y no se reproducen como estado vigente.
