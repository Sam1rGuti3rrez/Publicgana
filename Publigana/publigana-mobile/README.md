# PubliGana Mobile

Aplicación Expo/React Native de PubliGana. Expo Router proporciona navegación por archivos; la autenticación consume la API web y varias vistas de dominio aún usan datos de ejemplo.

## Inicio local

```sh
npm ci
npm start
```

Scripts disponibles: `start`, `reset-project`, `android`, `ios`, `web` y `lint`. No se declaran scripts de pruebas, typecheck o build.

El cliente admite `EXPO_PUBLIC_API_URL` en el archivo `.env` de esta carpeta. La URL debe incluir `/api`, por ejemplo:

```dotenv
EXPO_PUBLIC_API_URL=http://<HOST_ACCESIBLE>:3000/api
```

Para producción, usa el dominio HTTPS de la API. Si no defines la variable, `src/services/api.ts` usa `http://10.0.2.2:3000/api` en Android y `http://localhost:3000/api` en las demás plataformas. El primero corresponde al emulador Android; en dispositivos físicos configura un host de red accesible. Reinicia Expo y recarga la aplicación tras cambiar `.env`. Las variables `EXPO_PUBLIC_*` son parte del cliente y no deben contener secretos.

Consulta [documentación móvil](../../docs/MOBILE.md), [API](../../docs/API.md) y [puesta en marcha](../../docs/SETUP.md).
