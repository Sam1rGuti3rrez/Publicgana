# Puesta en marcha, configuración y calidad

## Requisitos, versiones y ubicación

No hay `package.json` en la raíz Git. Instala y ejecuta cada aplicación desde su propio directorio. Los manifiestos no declaran un campo `engines`; los paquetes bloqueados sí imponen los requisitos de Node.js indicados abajo. La web requiere PostgreSQL accesible para las operaciones de datos.

Versiones bloqueadas en `Publigana/publigana-next/package-lock.json` (no son necesariamente las versiones instaladas en una máquina concreta):

| Tecnología | Versión bloqueada |
| --- | --- |
| Next.js | 16.5.3 |
| React / React DOM | 19.2.8 / 19.2.8 |
| TypeScript | 5.9.3 |
| Prisma CLI | 7.10.1 |
| `@prisma/client` | 7.10.0 |
| `@prisma/adapter-pg` | 7.9.1 |
| PostgreSQL driver `pg` | 8.23.0 |

Los paquetes Prisma del lockfile requieren Node.js `^20.19`, `^22.12` o `>=24`; Next.js requiere `>=20.9`. Usa una versión que satisfaga ambas restricciones. El repositorio no fija una versión de npm.

## Web Next.js

Desde la raíz del repositorio:

```sh
cd Publigana/publigana-next
npm ci
```

Variables leídas por el código web/Prisma:

| Nombre | Requerida | Uso |
| --- | --- | --- |
| `DATABASE_URL` | Sí para Prisma CLI y consultas a base | URL PostgreSQL; `prisma.config.ts` la lee con `env()` y `app/lib/prisma.ts` la pasa a PrismaPg. |
| `JWT_SECRET` | Sí para cargar el módulo JWT | Firma y verificación de tokens. Debe ser un valor secreto aleatorio gestionado fuera del código. |
| `WEB_ORIGIN` | Recomendada, especialmente en producción | Origen HTTP(S) confiable de la web. En desarrollo, si no se configura, el código usa `http://localhost:3000`. En producción, si se omite, la validación compara el origen de la solicitud con el host recibido bajo HTTPS; configúrala explícitamente para fijar el origen esperado. |
| `NODE_ENV` | Gestionada por Next.js | Controla, entre otros, la bandera `Secure` de la cookie y el fallback de desarrollo para `WEB_ORIGIN`. No suele configurarse manualmente en un despliegue Next.js. |

No se incluye un `.env.example` versionado. Crea localmente `Publigana/publigana-next/.env` con valores proporcionados/generados para tu entorno; no copies secretos a documentos ni al control de versiones:

```dotenv
DATABASE_URL="postgresql://<USUARIO>:<CONTRASENA>@<HOST>:<PUERTO>/<BASE>?schema=public"
JWT_SECRET="<SECRETO_ALEATORIO>"
WEB_ORIGIN="http://localhost:3000"
```

Los marcadores son ficticios y no son credenciales utilizables. No se debe imprimir el archivo `.env`. `WEB_ORIGIN` en producción debe ser el origen canónico HTTPS que administra el equipo.

### Ejecutar

```sh
npm run dev
```

Los scripts web declarados:

| Comando | Uso |
| --- | --- |
| `npm run dev` | Next.js desarrollo. |
| `npm run build` | Build de producción. |
| `npm run start` | Servir un build generado. |
| `npm run lint` | ESLint. |
| `npm run update:divipola` | Actualizar catálogo DIVIPOLA desde el script del proyecto; requiere revisión del cambio generado. |
| `npm run test:leads` | Pruebas de creación/validación de leads. |
| `npm run test:municipalities` | Pruebas del catálogo municipal. |
| `npm run test:location-form` | Pruebas de estado del formulario de ubicación. |
| `npm run test:register` | Pruebas del flujo de registro. |
| `npm run test:security` | Pruebas de sesión y seguridad web. |
| `npm run test:authorization` | Pruebas de roles, permisos, políticas de propiedad y respuestas de autorización. |

Comprobaciones adicionales:

```sh
npx tsc --noEmit
npx prisma validate
```

Prisma CLI carga `prisma.config.ts`; al acceder a `env("DATABASE_URL")`, puede requerir esa variable incluso para validar/generar. No se ejecuta ni se recomienda ninguna migración automáticamente como parte de la instalación.

## Aplicación móvil

```sh
cd Publigana/publigana-mobile
npm ci
npm start
```

Scripts presentes en el manifiesto móvil: `start`, `reset-project`, `android`, `ios`, `web` y `lint`. No hay scripts declarados de test, typecheck o build. El cliente lee opcionalmente `EXPO_PUBLIC_API_URL` desde `Publigana/publigana-mobile/.env`; incluye `/api` en la URL, por ejemplo:

```dotenv
EXPO_PUBLIC_API_URL=http://<HOST_ACCESIBLE>:3000/api
```

En producción usa el dominio HTTPS de la API. Si la variable falta, `src/services/api.ts` usa `http://10.0.2.2:3000/api` en Android y `http://localhost:3000/api` en otras plataformas; esos valores predeterminados no sustituyen una dirección alcanzable desde un dispositivo físico. Reinicia Expo (`npm start`) y recarga la aplicación después de cambiar la variable. Las variables `EXPO_PUBLIC_*` son públicas y quedan en el cliente: no incluyas secretos de servidor. Consulta [Aplicación móvil](MOBILE.md) para los detalles por plataforma.

## Prisma, migraciones y seed

`prisma.config.ts` declara `prisma/seed.ts`. Prisma Client se genera en `app/generated/prisma`. Antes de usar una base existente, revisa [Base de datos](DATABASE.md): hay discrepancias de historial Flyway/Prisma y diferencias de esquema reportadas. No ejecutes `migrate dev`, `migrate deploy`, `migrate resolve`, `db push` o `migrate reset` contra una base compartida/producción hasta tener un plan probado y autorizado.

El seed incluye una credencial fija de administrador de desarrollo y realiza upserts; no lo ejecutes en un entorno compartido o producción. Debe revisarse y sustituirse antes de recomendar bootstrap de entornos nuevos.

## Despliegue

El repositorio contiene una aplicación Next.js que puede compilarse con `npm run build` y servirse con `npm run start`; esto no confirma un despliegue actual ni el proveedor/configuración efectiva de producción. La configuración de Vercel, dominio, variables y proyecto de base debe confirmarla su administrador antes de desplegar. Configura secretos en el gestor del entorno y no en Git.

## Estado de validación

Los scripts anteriores son comandos disponibles en `package.json`; su presencia no implica que se hayan ejecutado en la actualización documental. No se ejecutaron pruebas, lint, TypeScript ni build para este cambio, que modifica solo documentación. La base de datos, migraciones y el seed no se ejecutaron.
