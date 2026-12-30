# Aplicación móvil

## Tecnologías y estructura

`Publigana/publigana-mobile` usa Expo, Expo Router, React Native, TypeScript, Axios, React Hook Form y Zod, según `package.json`. Las rutas viven en `src/app`; el estado de autenticación está en `src/context/AuthContext.tsx`; API y autenticación están en `src/services`; persistencia de token está en `src/storage/tokenStorage.ts`.

El cliente Axios de `src/services/api.ts` usa opcionalmente `EXPO_PUBLIC_API_URL`. Configúrala en `Publigana/publigana-mobile/.env`, en la raíz de la aplicación Expo:

```dotenv
EXPO_PUBLIC_API_URL=http://<HOST_ACCESIBLE>:3000/api
```

Sustituye el marcador por una dirección alcanzable desde el dispositivo; la URL debe incluir `/api` porque los servicios agregan rutas como `/auth/login` y `/usuarios/me`. El cliente elimina barras finales. En producción, configura el dominio HTTPS de la API. Las variables `EXPO_PUBLIC_*` se incorporan al bundle y son públicas: no las uses para secretos. El `.env` local está ignorado por Git.

Si la variable no está definida, el código usa `http://10.0.2.2:3000/api` en Android y `http://localhost:3000/api` en las demás plataformas. `10.0.2.2` es el acceso al host desde el emulador Android; en un dispositivo Android físico se debe definir un host accesible en la red. `localhost` solo sirve cuando el runtime comparte el host de desarrollo, por ejemplo en desarrollo web local o un simulador; en dispositivos físicos configura una dirección accesible.

No dejes la variable definida como cadena vacía: el cliente solo usa el fallback si está ausente y no valida el valor configurado. En Expo Web, cambiar la URL no cambia CORS del backend: login y registro permiten únicamente el origen `http://localhost:8081`, y `GET /api/usuarios/me` no declara cabeceras CORS. Por eso el flujo web puede fallar desde otros orígenes; en apps nativas CORS del navegador no aplica.

Después de cambiar `.env`, reinicia Expo (`npm start`) y recarga la aplicación para que el nuevo valor se incorpore al bundle.

## Funcionalidad observada

- Flujo de bienvenida, registro e inicio de sesión.
- Contexto que conserva sesión y consulta `GET /api/usuarios/me`.
- Almacenamiento con SecureStore en nativo y `localStorage` para web.
- Navegación a áreas de promotor y empresa.
- Registro envía datos requeridos de residencia/ubicación y el backend valida país CO, confirmación y municipio.

Las vistas de campaña, ganancias, analítica y empresa contienen datos de muestra o acciones simuladas. Los servicios de campañas, empresa, promotor y usuario existen pero no ofrecen una integración de dominio completa. No afirmar que campañas, pagos, sorteos o métricas sean funcionalidad móvil conectada a PostgreSQL.

## Integración y límites

`AuthService` implementa consumo de registro, login y perfil actual. Axios agrega el access token si existe. La API normaliza los roles de registro a `promotor`/`negocio`, mientras algunos componentes/tipos móviles comparan roles en mayúsculas; el enrutamiento puede ser inconsistente según el valor devuelto por la base. La unificación de roles sigue pendiente.

No se observó configuración de despliegue móvil o URL por entorno. Las pruebas de dispositivo, builds nativos y disponibilidad del servidor no se verificaron en esta actualización.

## Comandos disponibles

Desde `Publigana/publigana-mobile`:

```sh
npm ci
npm start
npm run android
npm run ios
npm run web
npm run lint
```

El manifiesto no declara scripts de pruebas, TypeScript independiente ni build. Véase [Puesta en marcha](SETUP.md) y [API](API.md).
