# Diagnóstico de seguridad de dependencias — Next.js 16.5.1

> **Registro histórico (2026-12-09 a 2026-12-10):** la versión actual del lockfile es Next.js 16.5.3. Las auditorías, versiones transitivas y decisiones de este informe corresponden a las fases y árboles descritos en él; no representan una auditoría de dependencias actual.

**Fase:** E.2 — diagnóstico y planificación  
**Consulta de fuentes:** 2026-12-09  
**Ejecución E.3.1:** 2026-12-10  
**Repositorio:** `Publicgana`, rama `upgrade/next-16.5`  
**Aplicación:** `Publigana/publigana-next`

## 1. Alcance y restricciones

E.2 se realizó en modo de diagnóstico. No se ejecutó una corrección real mediante `npm audit fix`, ni se cambió código, configuración de Prisma, esquema o base de datos. Se consultaron registros oficiales de GitHub, NVD, npm y documentación de Prisma. La simulación `npm audit fix --dry-run --json` dejó intactos `package.json` y `package-lock.json`.

E.3.1 recibió autorización expresa el 2026-12-10 y se cerró con GO. E.3.2 se autorizó y cerró después con GO. E.3.3.A se completó como diagnóstico; B y C remediaron Effect y dejaron las auditorías en cero; D pasó 55/55. E quedó inicialmente bloqueada por un servidor Next ajeno, pero se completó después de que su propietario liberó el puerto. E.3.3.F quedó documentada y el cierre E.3.3 es GO. Producción permanece NO GO por los controles de despliegue y reconciliación independientes pendientes.

## 2. Línea base E.2

| Componente | Versión comprobada |
|---|---:|
| Node.js / npm | 26.14.0 / 11.21.3 |
| Next.js / `eslint-config-next` | 16.5.1 / 16.5.1 |
| React / React DOM | 19.2.8 / 19.2.8 |
| Prisma CLI / Client | 7.10.0 / 7.10.0 |
| ESLint / TypeScript | 9.39.5 / 5.9.3 |
| `cross-spawn` | 7.0.6 |
| `effect` | 3.20.0 |
| `minimatch` afectado | 10.2.6 |

`npm audit` encontró **11 entradas**: 1 crítica, 3 altas y 7 moderadas. `npm audit --omit=dev` encontró **4**: 1 crítica, 3 altas y 0 moderadas. Ambos comandos terminan con código 1 por los avisos. `npm ls cross-spawn effect minimatch --all` y los tres `npm explain` terminaron con código 0.

Las 11 entradas no corresponden a 11 avisos independientes: npm también contabiliza metavulnerabilidades heredadas por `prisma` y `@prisma/config` desde `effect`, y por paquetes de `typescript-eslint` desde `minimatch`.

### Cadenas identificadas

- `eslint@9.39.5` → `cross-spawn@7.0.6`.
- `prisma@7.10.0` → `@prisma/dev@0.24.17` → `foreground-child@3.3.1` → `cross-spawn@7.0.6`.
- `prisma@7.10.0` → `@prisma/config@7.10.0` → `effect@3.20.0`.
- `eslint-config-next@16.5.1` → `typescript-eslint@8.66.0` → `@typescript-eslint/typescript-estree@8.66.0` → `minimatch@10.2.6`.
- `minimatch@3.1.5` en la raíz y bajo herramientas ESLint no está afectado por los rangos de estos avisos.

`cross-spawn` y `effect` se incluyen en el árbol `--omit=dev` porque el manifiesto declara `prisma` en `dependencies`. Esto muestra presencia en el árbol de producción, no uso confirmado de las funciones vulnerables desde el servidor.

## 3. Avisos oficiales verificados

Las versiones corregidas son las primeras publicadas como corregidas por cada advisory. Para el aviso más reciente de `cross-spawn`, la versión común recomendada es 7.1.1 o superior. Las CVSS corresponden a la versión indicada por GitHub/NVD.

| GHSA | CVE | Paquete | Severidad / CVSS | Afectadas | Primera corregida |
|---|---|---|---|---|---|
| [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) | [CVE-2026-137199](https://nvd.nist.gov/vuln/detail/CVE-2026-137199) | `cross-spawn` | Critical / CVSS 4.0 9.2 | `>=7.0.0 <7.1.0` | 7.1.0 |
| [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) | [CVE-2026-137198](https://nvd.nist.gov/vuln/detail/CVE-2026-137198) | `cross-spawn` | High / CVSS 4.0 8.3 | `>=7.0.4 <7.1.0` | 7.1.0 |
| [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) | [CVE-2026-137197](https://nvd.nist.gov/vuln/detail/CVE-2026-137197) | `cross-spawn` | High / CVSS 3.1 8.1 | `>=7.0.0 <7.1.1` | 7.1.1 |
| [GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw) | [CVE-2026-121707](https://nvd.nist.gov/vuln/detail/CVE-2026-121707) | `effect` | High / CVSS 4.0 8.7 | `<=3.22.0` | 3.22.1 |
| [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | [CVE-2026-118764](https://nvd.nist.gov/vuln/detail/CVE-2026-118764) | `minimatch` | Moderate / CVSS 4.0 6.9 | `>=7.0.0 <11.0.1` | 11.0.1 |
| [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | [CVE-2026-140006](https://nvd.nist.gov/vuln/detail/CVE-2026-140006) | `minimatch` | Moderate / CVSS 3.1 5.4 | `>=7.4.0 <=11.0.7` | 11.0.8 |

`cross-spawn@7.1.2` is published on npm, has `engines.node >=8`, and is compatible with Node 26.14.0. Its release line includes the fixes; the installed result is recorded in the E.3.1 addendum.

## 4. Simulación npm

Comando: `npm audit fix --dry-run --json`, exit code 1. La simulación propuso 1 paquete añadido, 28 actualizados y 0 eliminados. Entre los cambios principales:

- `cross-spawn` 7.0.6 → 7.1.2.
- `typescript-eslint` y `@typescript-eslint/*` 8.66.0 → 8.75.0; `minimatch` 10.2.6 → 11.0.12.
- Prisma 7.10.0 → 7.10.1, además de paquetes `@prisma/*`.
- Actualizaciones transitivas adicionales (`pkg-types`, `confbox`, `exsolve`, `semver`, `brace-expansion`, entre otras).

La salida simulada seguía mostrando 11 entradas y no es una auditoría posterior de un árbol realmente instalado. La simulación dejaba `@prisma/config@7.10.1` dependiendo exactamente de `effect@3.20.0`; por tanto, el patch Prisma 7.10.1 no remedia por sí solo el aviso de `effect`.

Hashes SHA-256 antes y después de la simulación, idénticos:

- `package.json`: `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19`
- `package-lock.json`: `2567C0D6335BDCFDA2B37D16E3DC54B252BB59095D2BEFE6C945447F87DE9A80`

## 5. Evaluación de exposición

| Aviso | Desarrollo local / Windows | CI/CD | Servidor / artefacto | Alcanzabilidad desde entradas no confiables |
|---|---|---|---|---|
| `cross-spawn` | La vulnerabilidad es específica de Windows. `foreground-child` usa `cross-spawn` en Windows; Prisma CLI es una cadena identificada. | No hay workflows de CI rastreados en este repositorio; exposición concreta no determinada. | La auditoría `--omit=dev` lo incluye por la cadena Prisma; no se inspeccionó un artefacto desplegable. | No se encontró uso de `cross-spawn` ni llamadas `child_process` desde `app/` o `scripts/`. No demostrada para HTTP. Requiere argumentos no confiables y la forma de invocación descrita por cada GHSA. |
| `effect` | Prisma/config tooling. | Posible si CI ejecuta Prisma CLI; configuración CI no determinada. | Está en el árbol de producción por clasificación del manifiesto Prisma; inclusión/uso en artefacto no verificados. | No se encontraron imports de Effect ni `Schema.TemplateLiteral` en la aplicación o `@prisma/config` compilado inspeccionado. Alcanzabilidad de la función afectada no demostrada. |
| `minimatch` | Instancia 10.2.6 de herramienta ESLint/TypeScript, solo desarrollo. | Riesgo potencial si CI ejecuta ESLint sobre patrones controlables; configuración no encontrada. | No apareció en `npm audit --omit=dev`; no observado en runtime de producción. | No se encontró uso directo en código de la app. Sin evidencia de patrones controlados externamente. |

La presencia vulnerable no equivale a explotabilidad demostrada. No se probó ningún payload ni se hicieron pruebas de explotación.

## 6. Alternativas para `effect`

| Alternativa | Evidencia y evaluación |
|---|---|
| A. Actualizar a Prisma 7.10.1 | Ensayo aislado: CLI, Client, Config y adapter-pg 7.10.1 son candidatos estables compatibles con Node 26; por sí solos mantienen `effect: 3.20.0` y los tres avisos altos. |
| B. Resolver por rangos existentes | No viable: `@prisma/config@7.10.0` y 7.10.1 declaran `effect: 3.20.0` exacto. No hay un rango semver que actualice Effect transitivamente. |
| C. Override a `effect@3.22.6` | Ensayado en copia aislada tanto con Prisma 7.10.0 como con el stack Prisma 7.10.1 alineado. `npm ci`, las auditorías completa/de producción, `prisma validate` y `prisma generate` pasaron; el lockfile actualizó solo la entrada de Effect en el candidato mínimo. Sigue siendo un override fuera del pin exacto de Prisma y requiere aprobación y regresión completa antes de uso real. |
| D. Mover Prisma CLI a `devDependencies` | Ensayo aislado con Prisma fijado en 7.10.0: no elimina los avisos; `npm audit --omit=dev` conserva los tres y `npm ci --omit=dev` instala el CLI como peer opcional de `@prisma/client`. No es una remediación. |
| E. Mitigación temporal | No se encontró una llamada alcanzable desde entradas HTTP a la función afectada. Mantener el árbol actual como máximo para desarrollo cauteloso, controlar la ejecución de Prisma CLI/config en CI y no aceptar configuración Prisma no confiable; esto no limpia la auditoría ni autoriza producción. |

Los ensayos de `validate`/`generate` reducen, pero no eliminan, el riesgo del override: no ejecutaron la suite de aplicación, el build ni una conexión a PostgreSQL. No debería cambiar el esquema por sí mismo; cualquier validación posterior debe excluir migraciones y escrituras de base.

## 7. Plan de fases E.3

Los comandos de esta sección son propuestas, no autorización para ejecutarlos. Se ejecutó únicamente E.3.1 tras aprobación expresa posterior.

| Fase | Alcance / propuesta | Aceptación y pruebas | Reversión |
|---|---|---|---|
| E.3.1 | Resolver `cross-spawn` compatible en lockfile, idealmente 7.1.2; `npm update cross-spawn --package-lock-only --save=false`; `npm ci`. | `npm ls`/`npm explain`; auditorías completas y `--omit=dev`; 55 tests, Prisma validate/generate, typegen, TypeScript, lint y build. Confirmar que no cambió `package.json`, Prisma, esquema ni migraciones. | Restaurar solo el lockfile al snapshot/hash inmediatamente anterior a E.3.1, nunca `git restore` de todo el árbol. |
| E.3.2 | Actualizar `typescript-eslint` dentro de rangos soportados para resolver `minimatch`; validar ESLint 9.39.5, TS 5.9.3 y `eslint-config-next` 16.5.1. | `npm ls minimatch --all`, lint, TypeScript, 55 tests y build; auditorías posteriores. | Snapshot de manifiesto/lockfile al inicio de E.3.2. |
| E.3.3.A | Diagnóstico, fuentes oficiales, compatibilidad y ensayos aislados. | Evidencia registrada en la sección 12; sin modificar manifiestos reales ni conectar a PostgreSQL. | No aplica: los ensayos se mantuvieron en directorios temporales. |
| E.3.3.B–F | Solo tras autorización: implementar la solución seleccionada, auditar, ejecutar regresión, integración local de solo lectura y cerrar documentación. | Cero hallazgos de npm, 55 pruebas como mínimo, TypeScript/lint/build aprobados, cinco endpoints HTTP y health PostgreSQL local sin escrituras. | Restaurar manifiestos físicamente desde el respaldo E.3.3.A y verificar sus hashes; después `npm ci` y verificar el árbol restaurado. |
| E.3.4 | Auditorías post-remediación (`npm audit --json`, `npm audit --omit=dev --json`) y análisis de árbol. | Sin críticas/altas no aceptadas; justificar moderadas restantes. |
| E.3.5 | Regresión automatizada completa. | 55 tests como mínimo, TypeScript, lint sin nuevos errores/avisos injustificados y build. |
| E.3.6 | Documentar y decidir cierre de seguridad. | Informe actualizado y aprobación humana. Producción permanece NO GO hasta satisfacer criterios de seguridad y reconciliación de migraciones. |

## 8. Evidencia y estado E.3.1 — 2026-12-10

**Inicio:** rama `upgrade/next-16.5`. El estado inicial ya contenía modificaciones preexistentes en `package.json` y `package-lock.json` por la actualización Next, además de AGENTS.md, archivos generados de Prisma y Footer.tsx. Hashes del manifiesto/lockfile antes de E.3.1:

- `package.json`: `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19`
- `package-lock.json`: `2567C0D6335BDCFDA2B37D16E3DC54B252BB59095D2BEFE6C945447F87DE9A80`

`npm view cross-spawn@7.1.2 version engines dependencies --json` confirmó versión 7.1.2, Node `>=8` y dependencias compatibles con la línea 7.0.6. `package.json` no se modificó.

Se ejecutó `npm update cross-spawn --package-lock-only --save=false`; exit 0. La primera resolución actualizó `cross-spawn` y npm también añadió seis entradas `inBundle` de la variante WASM opcional de Tailwind. Esas seis entradas adicionales se retiraron del lockfile para mantener el cambio dentro del alcance autorizado. La comparación con la línea base capturada antes de E.3.1 muestra que el `git diff --numstat` del lockfile pasó de **362/181** a **365/184**: un delta neto de tres líneas añadidas y tres eliminadas, correspondiente a la sustitución del registro (versión, URL e integridad) de `cross-spawn`. El SHA del `package.json` permaneció idéntico. No se modificaron versiones de Prisma, código fuente, esquema ni migraciones.

El hash del `package-lock.json` capturado antes de E.3.1 fue `2567C0D6335BDCFDA2B37D16E3DC54B252BB59095D2BEFE6C945447F87DE9A80`; el hash final es `CB53E0ED15DDC4EB6328C41B9D28A87429DC6874D323807A759E83F0D6674AFB`. Como la línea base preexistente ya tenía cambios no confirmados por la actualización Next, se conserva como evidencia el hash y numstat previos; no se usó `git restore` ni se descartaron esos cambios.

`npm ci` con el lockfile final terminó con exit 0 (525 paquetes añadidos, 526 auditados, **72,90 s**). `npm ls cross-spawn --all` terminó con exit 0 y mostró `cross-spawn@7.1.2` compartido por `eslint@9.39.5` y por `prisma@7.10.0` → `@prisma/dev@0.24.17` → `foreground-child@3.3.1`. Prisma CLI/Client permanecen en 7.10.0; Next.js 16.5.1, React 19.2.8, TypeScript 5.9.3 y ESLint 9.39.5 no cambiaron.

### Auditorías posteriores

| Comando | Exit | Resultado |
|---|---:|---|
| `npm audit --json` | 1 | 10 entradas: 0 críticas, 3 altas, 7 moderadas |
| `npm audit --omit=dev --json` | 1 | 3 altas, 0 críticas, 0 moderadas |

`cross-spawn` dejó de aparecer en ambas auditorías: el hallazgo crítico se eliminó. Persisten los tres avisos altos agrupados en `effect` → `@prisma/config` → `prisma`; permanecen las siete entradas moderadas relacionadas con `minimatch`/`typescript-eslint`. No se aplicó ningún fix adicional.

### Regresión posterior a `npm ci`

Los comandos se ejecutaron secuencialmente; todos terminaron con exit 0 salvo las auditorías indicadas anteriormente.

| Comando | Exit | Duración | Resultado |
|---|---:|---:|---|
| `npx prisma validate` | 0 | 3,85 s | Esquema válido |
| `npx next typegen` | 0 | 2,42 s | Tipos generados |
| `npx tsc --noEmit` | 0 | 4,20 s | Sin errores |
| `npm run lint` | 0 | 10,81 s | 0 errores; 4 advertencias preexistentes |
| `npm run test:leads` | 0 | 1,49 s | 25/25 |
| `npm run test:municipalities` | 0 | 1,30 s | 1/1 |
| `npm run test:location-form` | 0 | 0,99 s | 1/1 |
| `npm run test:register` | 0 | 1,28 s | 6/6 |
| `npm run test:security` | 0 | 0,95 s | 8/8; advertencia Node sobre módulo |
| `npm run test:authorization` | 0 | 1,44 s | 14/14 |
| `npm run build` | 0 | 8,36 s | Next.js 16.5.1; build y 25 páginas estáticas aprobados |

Total: **55/55 pruebas**. `prisma generate` no se ejecutó para no modificar archivos generados de Prisma; los 26 archivos rastreados permanecieron byte-idénticos a `HEAD`. No se ejecutaron migraciones, ni se cambió la base de datos. `git diff --check` terminó con exit 0; continúan los avisos LF/CRLF preexistentes.

| Control E.3.1 | Estado |
|---|---|
| Candidato corregido compatible con Node | PASS |
| Lockfile resuelve `cross-spawn@7.1.2` | PASS |
| `package.json` intacto | PASS |
| `npm ci` con lockfile final | PASS |
| Auditoría: hallazgo crítico `cross-spawn` eliminado | PASS |
| Regresión | PASS — 55/55; TypeScript y build aprobados |
| Diff E.3.1 | WARNING — numstat delta +3/-3 y manifiesto intacto; se eliminaron seis entradas opcionales ajenas generadas por npm |
| `prisma generate` | NOT EXECUTED — no modificar artefactos Prisma |
| E.3.2 / E.3.3 | NOT AUTHORIZED / NOT EXECUTED |

**Decisiones:** cierre operativo E.3.1 **GO**. E.2 queda cerrado como diagnóstico y E.3.1 como remediación del hallazgo crítico `cross-spawn`. E.3.2 y E.3.3 **NO GO / no iniciadas** sin autorización. Producción **NO GO**: siguen tres avisos altos de `effect`/Prisma y la reconciliación de migraciones independiente pendiente. La alcanzabilidad de `effect` y la composición final del artefacto desplegable no quedaron demostradas.

## 9. E.3.1 cierre complementario y E.3.2 — 2026-12-10

### Respaldo y estado inicial

La verificación comenzó en `upgrade/next-16.5`, con el puerto 3000 libre y sin servidores Next.js del proyecto. El estado inicial ya contenía cambios previos en `AGENTS.md`, `Footer.tsx`, los 26 archivos generados de Prisma, `package.json`, `package-lock.json` y los informes de validación.

Antes de ejecutar comandos que pudieran generar archivos se creó una copia física fuera del repositorio en:

`C:\Users\BRATCINEY\AppData\Local\Temp\Publicgana-E3.2-backup-20261210-085103`

Los hashes SHA-256 de originales y copias coincidieron:

| Archivo | SHA-256 inicial y copia | Verificación |
|---|---|---|
| `package.json` | `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19` | PASS |
| `package-lock.json` | `CB53E0ED15DDC4EB6328C41B9D28A87429DC6874D323807A759E83F0D6674AFB` | PASS |

El directorio incluye `git-status-before.txt` y el inventario SHA-256 previo de los archivos generados de Prisma. La copia sigue intacta; no se usó `git reset`, `git restore` ni `HEAD` para respaldar o recuperar manifiestos.

### Cierre complementario E.3.1

Los comandos Prisma/Next se repitieron con la invocación exacta después de que una primera invocación anidada de `npx` mostrara una advertencia sobre la descarga local de `npx@10.2.2`. Esa descarga fue a la caché npm, no al proyecto; los hashes de ambos manifiestos siguieron coincidiendo con el respaldo.

| Comando | Exit | Duración | Resultado |
|---|---:|---:|---|
| `npx prisma validate` | 0 | 3,99 s | Esquema válido |
| `npx prisma generate` | 0 | 4,36 s | Prisma Client 7.10.0 generado |
| `npx next typegen` | 0 | 2,47 s | Tipos generados |
| `npx tsc --noEmit` | 0 | 4,68 s | Sin errores |

Los 26 archivos generados de Prisma conservaron exactamente sus hashes previos a `prisma generate` (0 cambiados, 0 añadidos).

Se inició una instancia propia con `npm run dev`: Next.js 16.5.1, Turbopack, PID 9292, lista en 1,031 s. GET `/`, `/docs`, `/api/municipios?contract=2` y `/api/health` devolvieron HTTP 200. El endpoint de salud confirmó `ok=true` y `database=connected`; ejecuta una lectura con PrismaPg (`findFirst`), sin escrituras. No se insertaron ni modificaron datos. No aparecieron errores P1000 ni ECONNREFUSED. El servidor de validación se detuvo mediante su PID; el puerto 3000 quedó libre.

### E.3.2 — auditoría y compatibilidad

Antes de cualquier actualización, los árboles mostraron `typescript-eslint@8.66.0` como dependencia transitiva de `eslint-config-next@16.5.1`; `@typescript-eslint/typescript-estree@8.66.0` usa `minimatch@10.2.6`. `minimatch@3.1.5` también aparece bajo ESLint y complementos, pero no está dentro de los rangos vulnerables identificados y no se propuso actualizarlo.

| Auditoría previa | Exit | Resultado |
|---|---:|---|
| `npm audit --json` | 1 | 0 críticas, 3 altas, 7 moderadas, 10 total |
| `npm audit --omit=dev --json` | 1 | 0 críticas, 3 altas, 0 moderadas, 3 total |

La auditoría local asoció `minimatch` con GHSA-g3hv-75wg-m249 (afectadas `>=7.0.0 <11.0.1`) y GHSA-c859-jr93-m5j4 (afectadas `>=7.4.0 <=11.0.7`). Las versiones corregidas indicadas por los rangos son, respectivamente, 11.0.1 o superior y superior a 11.0.7. `minimatch@11.0.12` satisface ambos y declara Node `20 || >=22`.

Los metadatos publicados verificaron que:

- `typescript-eslint@8.75.0` admite ESLint `^8.57.0 || ^9.0.0 || ^10.0.0`, TypeScript `>=4.8.4 <6.1.0` y Node `^18.18.0 || ^20.9.0 || >=21.1.0`.
- `eslint-config-next@16.5.1` requiere ESLint `>=9.0.0`, TypeScript `>=4.8.4 <6.1.0` y declara `typescript-eslint: ^8.56.0`.
- `@typescript-eslint/typescript-estree@8.75.0` declara `minimatch: ^11.0.1`.

Por tanto, el candidato `typescript-eslint@8.75.0` es compatible con ESLint 9.39.5, TypeScript 5.9.3, Next.js 16.5.1 y Node.js 26.14.0. La versión concreta `minimatch@11.0.12` satisface los rangos corregidos.

### Simulación y bloqueo preventivo

`npm update typescript-eslint --package-lock-only --save=false --dry-run --json` terminó con exit 0, pero informó cero cambios y no permitió evaluar el diff.

Según la alternativa prescrita, se ensayó el mismo update en un directorio temporal aislado con copias de los dos manifiestos. El ensayo terminó con exit 0 y produjo 7 entradas añadidas, 0 eliminadas y 15 entradas modificadas. Los cambios de `typescript-eslint`, los paquetes `@typescript-eslint`, `minimatch` y sus dependencias relacionadas correspondían al alcance analizado. De las 7 entradas nuevas, `node_modules/@isaacs/nonrecursive-glob-match` es una dependencia requerida por `minimatch@11`; las otras 6 son entradas `inBundle` opcionales de Tailwind, ajenas a E.3.2:

- `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/core`
- `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/runtime`
- `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/wasi-threads`
- `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@napi-rs/wasm-runtime`
- `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@tybys/wasm-util`
- `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/tslib`

El cambio de alcance no se ocultó ni se eliminó manualmente. En cumplimiento de la condición de parada, en este punto **no se ejecutó el update en el proyecto real ni `npm ci`**. El usuario autorizó después aceptar las seis entradas Tailwind en el alcance de E.3.2; la continuación y sus resultados se registran en la sección siguiente.

### Investigación alternativa autorizada

Se probaron tres alternativas únicamente en directorios temporales aislados con copias originales de ambos manifiestos:

| Estrategia | Resultado aislado | Evaluación |
|---|---|---|
| npm 11 con `--omit=optional` | 7 añadidas, 0 eliminadas, 15 modificadas; repite las 6 entradas Tailwind | No resuelve el cambio ajeno |
| `npm install --package-lock-only --save=false typescript-eslint@8.75.0` | 0 cambios | No actualiza la dependencia transitiva desde el manifiesto actual |
| npm 10.9.4 con el update dirigido | 7 añadidas, 0 eliminadas, 58 modificadas; mantiene las 6 entradas Tailwind y modifica metadatos de paquetes de plataforma | Más cambios fuera de alcance |

Ninguna alternativa permite generar un lockfile actualizado y verificable dentro del alcance original. En ese momento no se modificaron los manifiestos reales ni se ejecutó `npm ci`.

### Estado intermedio antes de la ampliación de alcance

| Control | Estado | Evidencia |
|---|---|---|
| Respaldo físico verificable previo | PASS | Dos copias y hashes iguales; estado Git capturado |
| Cierre complementario E.3.1 | PASS | Prisma, typegen, TypeScript, endpoints y salud PrismaPg correctos |
| Compatibilidad del candidato 8.75.0 / 11.0.12 | PASS | Rangos de Next, ESLint, TypeScript y Node compatibles |
| Simulación dry-run | WARNING | Exit 0; el resultado no informa cambios |
| Ensayo aislado y alternativas | BLOCKED | Las estrategias probadas introducen metadatos ajenos o no actualizan el paquete |
| Update del proyecto y `npm ci` | NOT EXECUTED en este punto | Parada preventiva obligatoria |
| Auditoría posterior y regresión E.3.2 | NOT EXECUTED en este punto | Pendientes de autorización para ampliar el alcance |
| E.3.3 (Effect/Prisma) | NOT EXECUTED | No autorizada |

**Decisión en ese punto de control:** E.3.2 **BLOCKED / NO GO**. El usuario autorizó después ampliar el alcance para incluir las seis entradas Tailwind; ver continuación.

## 10. E.3.2 — continuación autorizada y cierre — 2026-12-10

El usuario autorizó expresamente aceptar las seis entradas `inBundle` de Tailwind observadas en los ensayos aislados y continuar. El respaldo físico previo de [package.json](../../Publigana/publigana-next/package.json) y [package-lock.json](../../Publigana/publigana-next/package-lock.json) se mantuvo disponible en `C:\Users\BRATCINEY\AppData\Local\Temp\Publicgana-E3.2-backup-20261210-085103`.

Se ejecutó `npm update typescript-eslint --package-lock-only --save=false` (exit 0). La comparación estructural del lockfile contra el respaldo dio **7 entradas añadidas, 0 eliminadas y 15 modificadas**; coincidió exactamente con el diff aislado autorizado. Las 7 adiciones son la dependencia necesaria `@isaacs/nonrecursive-glob-match` y las seis entradas Tailwind aprobadas. Las 15 modificaciones corresponden a `typescript-eslint` y paquetes `@typescript-eslint` de 8.66.0 a 8.75.0, `minimatch` 10.2.6 a 11.0.12, y sus transitivas directas del árbol: `ignore` 7.0.6 a 7.0.17, `brace-expansion` 5.0.12 a 5.1.4 y `semver` 7.8.5 a 7.8.6. Se actualizaron `resolved`, `integrity` y metadatos/dependencias correspondientes a esos paquetes. No hubo eliminaciones ni otros cambios estructurales. `package.json` permaneció idéntico: SHA-256 `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19`. SHA-256 final del lockfile: `C847C54FD7AE2C3CF03DDCC2B4D7CD5515F89B2CD095D609F9DAF5156E1B7611`.

`npm ci` terminó con exit 0 en **68,25 s** (526 paquetes añadidos, 527 auditados). El árbol confirma `typescript-eslint@8.75.0`, `minimatch@11.0.12`, `cross-spawn@7.1.2`, Prisma CLI/Client 7.10.0 y `effect@3.20.0`. Las instancias `minimatch@3.1.5` permanecen sin actualizar.

### Auditoría posterior E.3.2

| Comando | Exit | Resultado |
|---|---:|---|
| `npm audit --json` | 1 | 0 críticas, 3 altas, 0 moderadas; total 3 |
| `npm audit --omit=dev --json` | 1 | 0 críticas, 3 altas, 0 moderadas; total 3 |

`minimatch` y los avisos moderados de `typescript-eslint` desaparecieron de las auditorías. Los tres avisos altos de `effect` → `@prisma/config` → `prisma` permanecen; no se degradó Prisma ni se modificó Effect.

### Regresión E.3.2

| Comando | Exit | Duración | Resultado |
|---|---:|---:|---|
| `npx prisma validate` | 0 | 3,69 s | Esquema válido |
| `npx prisma generate` | 0 | 4,12 s | Prisma Client 7.10.0 |
| `npx next typegen` | 0 | 2,42 s | Tipos generados |
| `npx tsc --noEmit` | 0 | 4,18 s | Sin errores |
| `npm run lint` | 0 | 10,13 s | 0 errores; 4 advertencias conocidas, ninguna nueva |
| `npm run test:leads` | 0 | 1,46 s | 25/25 |
| `npm run test:municipalities` | 0 | 1,24 s | 1/1 |
| `npm run test:location-form` | 0 | 1,06 s | 1/1 |
| `npm run test:register` | 0 | 1,34 s | 6/6 |
| `npm run test:security` | 0 | 1,03 s | 8/8; advertencia existente de módulo Node |
| `npm run test:authorization` | 0 | 1,52 s | 14/14 |
| `npm run build` | 0 | 8,21 s | Next.js 16.5.1/Turbopack; 25 páginas estáticas generadas |

Total: **55/55 pruebas**. Los 26 archivos generados de Prisma conservaron sus hashes previos a esta regresión (0 cambiados, 0 añadidos). `git diff --check` terminó con exit 0; persisten avisos LF/CRLF previos. No se modificó código fuente, esquema, migraciones ni datos.

### Integración local y cierre

Una instancia propia de Next.js 16.5.1/Turbopack inició en **986 ms** (PID 18308). GET `/`, `/docs`, `/docs/instalacion`, `/api/municipios?contract=2` y `/api/health` devolvieron HTTP 200. Health confirmó `database=connected` mediante lectura PrismaPg. No se insertaron ni cambiaron datos ni se observaron errores de autenticación, P1000 o ECONNREFUSED. La instancia se detuvo por su PID; el puerto 3000 quedó libre y no hay procesos Next.js del proyecto.

| Decisión | Estado |
|---|---|
| Cierre complementario E.3.1 | GO |
| E.3.2 — remediación minimatch | **GO** |
| E.3.3 — Effect/Prisma | NO GO / NOT EXECUTED; requiere autorización independiente |
| Desarrollo local | GO con cautela: persisten 3 avisos altos de Effect/Prisma |
| Producción | **NO GO**: 3 avisos altos en producción y reconciliación de migraciones pendiente |

Estos estados reflejan el punto de cierre E.3.2; el estado posterior de E.3.3.A se documenta en la sección 12.

**Reversión:** si se autorizara, restaurar físicamente solo los dos manifiestos desde la copia de seguridad indicada y comprobar los SHA-256 originales; no usar `git reset`, `git restore` ni alterar entradas individuales del lockfile.

## 11. Fuentes oficiales

Consultadas el 2026-12-09; metadatos de los candidatos E.3.2 verificados en npm Registry el 2026-12-10:

- GitHub Security Advisories enlazados en la matriz; avisos detallan alcance, condiciones, rangos y parches.
- NVD CVE enlazados en la matriz.
- npm Registry: [cross-spawn 7.1.2](https://registry.npmjs.org/cross-spawn/7.1.2), [Effect 3.22.1](https://registry.npmjs.org/effect/3.22.1), [minimatch 11.0.12](https://registry.npmjs.org/minimatch/11.0.12), [typescript-eslint 8.75.0](https://registry.npmjs.org/typescript-eslint/8.75.0), [typescript-estree 8.75.0](https://registry.npmjs.org/@typescript-eslint%2Ftypescript-estree/8.75.0).
- [Prisma ORM 7.10.1 release](https://github.com/prisma/orm/releases/tag/7.10.1); [Prisma CLI v7](https://www.prisma.io/docs/cli/v7).
- [typescript-eslint 8.75.0 release](https://github.com/typescript-eslint/typescript-eslint/releases/tag/v8.75.0); peers publicados admiten ESLint 9 y TypeScript 5.9.
- [npm audit documentation](https://docs.npmjs.com/cli/v11/commands/npm-audit).

## 12. E.3.3.A — diagnóstico Effect/Prisma — 2026-12-10

### Alcance y respaldo

Se ejecutó exclusivamente diagnóstico, consulta de fuentes y ensayos en directorios temporales. No se modificaron los manifiestos reales, código fuente, esquema Prisma ni datos; no se conectó a PostgreSQL y no se ejecutaron migraciones. El respaldo previo E.3.2 se mantuvo y no se sobrescribieron respaldos anteriores.

La rama era `upgrade/next-16.5`, el puerto 3000 estaba libre y no había servidores Next.js del proyecto. El árbol de Git ya contenía cambios anteriores en archivos de la aplicación, Prisma generado y manifiestos. Al terminar E.3.3.A, `package.json` y `package-lock.json` reales conservaron los hashes de entrada y el lockfile coincide con la referencia aprobada E.3.2:

| Archivo | Hash de referencia / original | Hash de copia E.3.3.A | Resultado |
|---|---|---|---|
| `package.json` | `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19` | `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19` | PASS |
| `package-lock.json` | `C847C54FD7AE2C3CF03DDCC2B4D7CD5515F89B2CD095D609F9DAF5156E1B7611` | `C847C54FD7AE2C3CF03DDCC2B4D7CD5515F89B2CD095D609F9DAF5156E1B7611` | PASS |

Respaldo físico verificable:

`C:\Users\BRATCINEY\AppData\Local\Temp\Publicgana-E3.3A-backup-20261210-102347`

Los hashes se compararon entre manifiestos reales y copias, y se volvieron a comprobar al cerrar el diagnóstico. Los ensayos están en `Publicgana-E3.3A-effect-override-3.22.6`, `Publicgana-E3.3A-aligned-prisma-effect-override` y `Publicgana-E3.3A-prisma-cli-dev-exact7100`, todos bajo `%TEMP%`; no se copiaron secretos.

### Línea base, árbol y avisos

Versiones observadas en el proyecto: Next.js 16.5.1, React 19.2.8, Prisma CLI/Client 7.10.0, adapter-pg 7.9.1, TypeScript 5.9.3, ESLint 9.39.5, Node 26.14.0, npm 11.21.3, `cross-spawn` 7.1.2 y `minimatch` afectado 11.0.12. La cadena relevante es:

```text
prisma@7.10.0
└─ @prisma/config@7.10.0
   └─ effect@3.20.0
```

`prisma`, `@prisma/client` y `@prisma/adapter-pg` están declarados en `dependencies`; `effect` es transitivo. `@prisma/config@7.10.0` declara `effect: 3.20.0` exacto. Los avisos de `prisma` y `@prisma/config` son metavulnerabilidades heredadas por npm, no nuevos CVE independientes.

| Auditoría de línea base | Exit | Resultado |
|---|---:|---|
| `npm audit` / `npm audit --json` | 1 | 3 altas, 0 moderadas, 0 críticas |
| `npm audit --omit=dev` / `npm audit --omit=dev --json` | 1 | 3 altas, 0 moderadas, 0 críticas |

El aviso raíz es [GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw), [CVE-2026-121707](https://nvd.nist.gov/vuln/detail/CVE-2026-121707): ReDoS de complejidad cúbica en `Schema.TemplateLiteral`, afectado hasta Effect 3.22.0 inclusive y corregido desde 3.22.1. El registro npm y la ficha general GHSA/NVD lo clasifican High, CVSS 4.0 8.7; la ficha del repositorio Effect etiqueta el aviso Moderate. Se conserva la clasificación High de npm para decisiones operativas. `effect@3.22.6` fue el candidato estable 3.x consultado y ensayado.

| Entrada de `npm audit` | Naturaleza | Severidad | Interpretación |
|---|---|---|---|
| `effect` / GHSA-7589-6fvf-x4pw | Aviso raíz, CVE-2026-121707 | High | Vulnerabilidad real en la versión instalada |
| `@prisma/config` | Metavulnerabilidad transitiva de npm | High | Hereda el aviso raíz; no es otro CVE |
| `prisma` | Metavulnerabilidad transitiva de npm | High | Hereda el aviso raíz; no es otro CVE |

### Condiciones y alcanzabilidad

El aviso requiere una plantilla `Schema.TemplateLiteral` con al menos dos spans `Schema.String` y una cadena no coincidente controlable por un atacante; el comportamiento vulnerable puede bloquear el event loop. La búsqueda en código de la aplicación no encontró imports de Effect ni usos de `Schema.TemplateLiteral`. El `@prisma/config` instalado inspeccionado usa esquemas estructurales (`Schema.Struct` y `Schema.decodeUnknownEither`), sin `Schema.TemplateLiteral`; el código examinado corresponde a la lectura/validación de configuración Prisma local.

**Hecho comprobado:** los avisos están presentes en el árbol de producción según `npm audit --omit=dev`, y `prisma` es además dependencia directa de producción. **No demostrado:** que una solicitud HTTP de PubliGana alcance la función vulnerable o que la aplicación sea explotable por esta vía. La ejecución del CLI en CI con configuración de repositorio sería otro contexto de uso que requiere revisar los pipelines concretos; en este repositorio no se localizó un workflow rastreado. La presencia en el árbol no prueba por sí sola explotabilidad. No se ejecutaron payloads ni pruebas de explotación.

Separar el CLI de `dependencies` no eliminó el problema en el ensayo: aunque se fijó Prisma 7.10.0 y se movió temporalmente a `devDependencies`, `npm audit --omit=dev` siguió mostrando los tres avisos, y `npm ci --omit=dev` instaló `prisma` como peer opcional de `@prisma/client`. El resultado no justifica ese cambio.

### Compatibilidad y estrategias ensayadas

Los metadatos de npm para Prisma CLI, Client, Config y adapter-pg 7.10.1 confirmaron versiones estables y soporte de Node `^20.19 || ^22.12 || >=24`; Node 26.14.0 satisface ese rango. `@prisma/config@7.10.1` sigue fijando `effect@3.20.0`. El adapter-pg 7.10.1 declara `@prisma/driver-adapter-utils@7.10.1` y `pg ^8.16.3`; el proyecto fija `pg ^8.23.0`.

| Estrategia | Evidencia aislada | Cambios estructurales frente al lock aprobado | Riesgo / decisión |
|---|---|---|---|
| Prisma 7.10.1 sin override | Instalación/resolución aislada compatible; las auditorías completa y de producción conservaron 3 altas porque Effect sigue en 3.20.0. | No constituye remediación del GHSA. | NO GO como solución por sí sola. |
| Override mínimo `effect: 3.22.6`, conservando Prisma 7.10.0 y adapter-pg 7.9.1 | `npm ci` exit 0 (**47,69 s**); ambas auditorías exit 0 con 0 avisos; `prisma validate` y `prisma generate` exit 0. `npm ls` del ensayo resolvió Effect 3.22.6 bajo Prisma Config. | Lockfile: 0 añadidas, 0 eliminadas, 1 entrada modificada: `node_modules/effect`, 3.20.0 → 3.22.6; `resolved` e `integrity` actualizados. Manifiesto temporal: solo se añadió el override. | **Candidato recomendado para E.3.3.B por mínimo impacto**, sujeto a autorización y regresión. El pin exacto interno de Prisma se elude; no equivale a soporte formal del proveedor. |
| Prisma CLI, Client y adapter-pg alineados en 7.10.1 + override Effect 3.22.6 | `npm ci` exit 0 (**51,11 s**); ambas auditorías exit 0 con 0 avisos; `prisma validate` y `prisma generate` exit 0. | Lockfile: 0 añadidas, 2 eliminadas, 16 modificadas. El manifiesto de prueba añadió el override y aprobaciones `allowScripts` para `prisma@7.10.1` y `@prisma/engines@7.10.1`. | Candidato viable alternativo, más amplio; requiere prueba completa del adapter/DB y revisión de aprobaciones de scripts. |
| Effect por rango transitivo | No existe rango: Prisma Config 7.10.0 y 7.10.1 fijan 3.20.0. | Ninguno. | NO GO. |
| Prisma CLI solo en devDependencies | Auditoría completa y `--omit=dev` conservan tres altas; `npm ci --omit=dev` vuelve a instalar el CLI por el peer opcional. | Ensayo aislado; no aplicado al proyecto. | NO GO como mitigación. |

Las 16 entradas modificadas en el candidato alineado fueron: `@prisma/adapter-pg`, `@prisma/client`, `@prisma/client-runtime-utils`, `@prisma/config`, `@prisma/debug`, `@prisma/driver-adapter-utils`, `@prisma/engines`, `@prisma/engines-version`, las dos entradas anidadas `@prisma/get-platform`, `@prisma/fetch-engine`, `effect`, `exsolve`, `pkg-types`, `confbox` y `prisma`. Se eliminaron solo dos copias anidadas de `@prisma/debug`. No se añadieron entradas. `@prisma/engines-version` cambió de `7.10.0-4.0edf323efd1d98336f3f0a68684b56f689b900d3` a `8.1.0-1.d1b3f377ca835d73fd50954a5e22128b9ebdd6b8`; es la dependencia de versión interna de engines, no una actualización del ORM Prisma a versión 8. Este cambio de metadatos se debe revisar si se elige el candidato alineado.

En ambos candidatos que incluyen el override, `npm audit` y `npm audit --omit=dev` terminaron en 0 con cero vulnerabilidades reportadas. Se conservaron `cross-spawn@7.1.2` y `minimatch@11.0.12`. Los ensayos usaron copias aisladas de manifiestos/configuración/esquema y no copiaron secretos, no ejecutaron código de aplicación, no se conectaron a PostgreSQL ni alteraron datos. La primera tentativa del candidato mínimo dejó lockfile/manifiesto desincronizados porque añadir el override no recalculó la entrada; `npm ci` rechazó correctamente esa copia. Se regeneró el lock aislado con `npm update effect --package-lock-only --save=false`, se volvió a ejecutar `npm ci` y el candidato final pasó. No se editó manualmente el lockfile.

El candidato alineado requirió agregar temporalmente permisos `allowScripts` exactos para las versiones Prisma 7.10.1; npm había advertido que las aprobaciones existentes solo cubrían 7.10.0. Si se selecciona esa alternativa, no debe omitirse la revisión de esos permisos. El candidato mínimo no requiere actualizar esas aprobaciones.

### Resultado técnico, PostgreSQL y límites de la evidencia

`prisma validate` y `prisma generate` pasaron en las dos copias que incorporan Effect 3.22.6; se usó una URL ficticia local para validación de configuración y no se abrió conexión. Ningún ensayo ejecutó las suites de la aplicación, lint, typegen, TypeScript, build o endpoints HTTP; son controles pendientes de E.3.3.B. Tampoco se verificó el adapter 7.10.1 contra PostgreSQL 19. El candidato mínimo conserva el Prisma Client/adapter del estado previamente integrado: en E.3.2 el health endpoint local informó `database=connected` con PrismaPg y lectura únicamente. La documentación de Prisma confirma PostgreSQL y driver adapter `pg`, pero esta fase no certifica el candidato nuevo contra PostgreSQL 19. No se inspeccionó el artefacto final de despliegue.

**Candidato recomendado para evaluación humana:** override mínimo `effect@3.22.6`, manteniendo el stack Prisma actual, debido a que actualiza una sola entrada de lockfile y no toca el adapter ya integrado. Esta elección acepta explícitamente el riesgo del override contra un pin exacto. La alternativa Prisma 7.10.1 alineada + override también logró cero hallazgos y validación/generación, pero amplía el delta del lockfile y exige validar PostgreSQL 19 y las aprobaciones `allowScripts`. Ninguna alternativa tiene aprobación para modificar el proyecto real.

### Matriz de estado

| Control | Estado | Evidencia / pendiente |
|---|---|---|
| Rama, puerto, servidores y versiones de entrada | PASS | `upgrade/next-16.5`; 3000 libre; ningún servidor Next del proyecto |
| Respaldo físico y hashes | PASS | Copia temporal E.3.3.A verificada; hash de lock coincide con referencia E.3.2 |
| Auditoría de línea base y árbol | PASS | 3 altas, 0 moderadas/críticas; un GHSA raíz y dos metavulnerabilidades |
| Advisory y versión corregida | PASS | GHSA/CVE, rango afectado y parche comprobados en fuentes oficiales |
| Alcanzabilidad desde HTTP | WARNING | No se encontró ruta de entrada; ausencia de uso observado no prueba inalcanzabilidad total |
| Ensayo aislado de override mínimo | PASS | `npm ci`, auditorías, `prisma validate` y `prisma generate` aprobados |
| Ensayo aislado Prisma 7.10.1 + override | PASS | Mismos smoke checks; 16 cambios/2 eliminaciones y aprobaciones de scripts |
| PostgreSQL 19 con los candidatos | NOT EXECUTED | No hubo conexión en E.3.3.A |
| Suite completa, TypeScript, lint, build y HTTP | NOT EXECUTED | Obligatorios en E.3.3.B |
| Manifiestos reales modificados | PASS — no | Hashes siguen iguales; cambios restringidos a copias temporales |
| E.3.3.B | BLOCKED | No autorizada por el alcance actual |
| E.3.3.C Effect/Prisma en proyecto real | NOT EXECUTED | Depende de autorización para B |
| Errores de ejecución detectados en el proyecto real | PASS | Ninguno; no se ejecutaron cambios en el proyecto real |

### Plan propuesto y reversión — sujeto a autorización expresa

1. **E.3.3.B — implementación controlada:** antes de escribir, crear nuevo respaldo físico verificable de manifiestos y confirmar rama/estado. Aplicar solo el candidato aprobado; opción recomendada para evaluación: añadir `overrides.effect = "3.22.6"` y resolver el lockfile en una copia/ensayo previo. No añadir cambios Prisma 7.10.1 ni `allowScripts` salvo que se elija explícitamente el candidato alineado. Comparar estructuralmente lockfile, `resolved`, `integrity`, dependencias y metadatos. Si aparece cualquier cambio fuera del alcance, detenerse sin `npm ci`.
2. **E.3.3.C — seguridad:** `npm ls effect prisma @prisma/client @prisma/config @prisma/adapter-pg --all`, `npm audit`, `npm audit --json`, `npm audit --omit=dev`, `npm audit --omit=dev --json`. Aceptar solo cero hallazgos y confirmar que `cross-spawn`/`minimatch` no regresaron.
3. **E.3.3.D — regresión:** ejecutar `npx prisma validate`, `npx prisma generate`, `npx next typegen`, `npx tsc --noEmit`, `npm run lint`, `npm run test:leads`, `npm run test:municipalities`, `npm run test:location-form`, `npm run test:register`, `npm run test:security`, `npm run test:authorization` y `npm run build`. Exigir al menos 55 pruebas, cero errores nuevos y ninguna advertencia nueva sobre la referencia de cuatro advertencias ESLint.
4. **E.3.3.E — integración local:** iniciar y detener únicamente el servidor propio; comprobar GET `/`, `/docs`, `/docs/instalacion`, `/api/municipios?contract=2` y `/api/health`; el health debe confirmar PrismaPg conectado con lectura de solo lectura. Sin migraciones, escrituras, producción ni exposición de credenciales.
5. **E.3.3.F — cierre:** actualizar informes con resultados reales, versiones/hashes y decisión GO/NO GO. Ante un fallo, restaurar físicamente solo `package.json` y `package-lock.json` desde el respaldo de esa fase, comprobar hashes y ejecutar `npm ci` para restablecer el árbol; no usar `git reset`, `git restore`, `HEAD` ni ediciones manuales del lockfile.

### Decisiones al cierre de E.3.3.A

| Decisión | Estado |
|---|---|
| E.3.1 — cierre complementario | GO, como se registró en E.3.2 |
| E.3.2 — remediación minimatch | GO |
| E.3.3.A — diagnóstico y ensayos | **GO — completado; no es remediación del proyecto real** |
| E.3.3.B — implementación | **BLOCKED / no autorizada; no ejecutada** |
| Desarrollo local | **GO con cautela** en el estado previo: los controles E.3.2 pasaron, pero persisten 3 hallazgos High del árbol y no se probó una solución integrada |
| Producción | **NO GO**: los manifiestos actuales aún reportan 3 hallazgos High; la alcanzabilidad y composición del artefacto no están completamente determinadas y la reconciliación de migraciones sigue pendiente |

Al cierre de E.3.3.A, la implementación todavía requería autorización expresa; esa autorización posterior y su alcance se registran en la sección 13. E.3.3.A no inició automáticamente ningún cambio.

La decisión de bloqueo anterior refleja el cierre de E.3.3.A. E.3.3.B–F recibió después autorización expresa; sus resultados parciales y el bloqueo de integración se registran en la sección 13.

### Fuentes oficiales consultadas en E.3.3.A

- [GitHub Advisory GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw), [CVE-2026-121707 en NVD](https://nvd.nist.gov/vuln/detail/CVE-2026-121707), [corrección Effect PR #6761](https://github.com/Effect-TS/effect/pull/6761) y [release Effect 3.22.1](https://github.com/Effect-TS/effect/releases/tag/effect@3.22.1).
- [Metadatos npm de Effect 3.22.6](https://registry.npmjs.org/effect/3.22.6), [Prisma Config 7.10.1](https://registry.npmjs.org/@prisma%2Fconfig/7.10.1), [Prisma CLI 7.10.1](https://registry.npmjs.org/prisma/7.10.1), [Prisma Client 7.10.1](https://registry.npmjs.org/@prisma%2Fclient/7.10.1) y [adapter-pg 7.10.1](https://registry.npmjs.org/@prisma%2Fadapter-pg/7.10.1).
- [Release Prisma ORM 7.10.1](https://github.com/prisma/orm/releases/tag/7.10.1) y [documentación Prisma ORM v7 para PostgreSQL y driver adapters](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql).

## 13. E.3.3.B–F — implementación autorizada y controles — 2026-12-10

### B.1 — verificación previa y respaldo

La autorización seleccionó **Fix all issues**, candidato mínimo **Effect 3.22.6**, manteniendo Prisma 7.10.0. Se confirmó la rama `upgrade/next-16.5`, Node 26.14.0, npm 11.21.3, el puerto 3000 libre y ningún proceso Next.js del proyecto al comenzar. El respaldo E.3.3.A y el ensayo aislado mínimo existían; sus hashes coincidieron con los registrados en la sección 12. El lockfile real comenzó con el hash de referencia E.3.2.

El worktree contenía modificaciones previas del usuario, incluidas `AGENTS.md`, `Footer.tsx`, archivos generados de Prisma y ambos manifiestos. Se preservaron. Antes de editar se creó otra copia física y se capturó `git status`:

`C:\Users\BRATCINEY\AppData\Local\Temp\Publicgana-E3.3B-backup-20261210-104408`

| Archivo | SHA-256 respaldado antes de B.2 | SHA-256 después de B.2 |
|---|---|---|
| `package.json` | `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19` | `3835C10F7320EC3AA788D9B63A8F5C13A6D746849284986A41EA7DE481810ECA` |
| `package-lock.json` | `C847C54FD7AE2C3CF03DDCC2B4D7CD5515F89B2CD095D609F9DAF5156E1B7611` | `7E6330C6F9ED6EF14CD06C36D9ED81BE8431C5A2F0CE8917DCFF03CF515193FD` |

Los hashes de entrada coincidieron con las copias físicas; los hashes finales coinciden byte por byte con los del candidato mínimo aislado aprobado en E.3.3.A.

### B.2 — cambio mínimo y comparación estructural

Se añadió `overrides.effect: "3.22.6"` a los overrides existentes (`deepmerge-ts` y `mysql2`); ninguno fue reemplazado ni eliminado. Se utilizó `npm update effect --package-lock-only --save=false` para resolver el lockfile. No se modificó `allowScripts`.

| Propiedad del lockfile | Resultado frente a respaldo |
|---|---|
| Entradas añadidas / eliminadas | 0 / 0 |
| Entradas modificadas | 1: `node_modules/effect`, 3.20.0 → 3.22.6 |
| `resolved` / `integrity` de Effect | Actualizados para la versión 3.22.6 |
| Dependencias, optional/peer dependencies y flags del paquete | Sin cambios |
| Cualquier otra entrada, incluidas `cross-spawn` y `minimatch` | Sin cambios |
| `allowScripts` | Idéntico a la copia de respaldo; sin permisos nuevos |
| Coincidencia con candidato aislado | Exacta para `package.json` y `package-lock.json` |

La comparación se aprobó antes de instalar. `npm ci` terminó con exit 0 en **71,74 s**: 526 paquetes añadidos, 527 auditados y cero vulnerabilidades reportadas.

### C. — auditoría y árboles

| Comando | Exit | Duración | Resultado |
|---|---:|---:|---|
| `npm audit` | 0 | 2,42 s | 0 vulnerabilidades |
| `npm audit --json` | 0 | 2,02 s | 0 críticas, altas, moderadas o bajas |
| `npm audit --omit=dev` | 0 | 1,99 s | 0 vulnerabilidades de producción |
| `npm audit --omit=dev --json` | 0 | 1,89 s | 0 vulnerabilidades en JSON |
| `npm ls effect --all` | 0 | 1,80 s | `effect@3.22.6 overridden` bajo Prisma Config 7.10.0 |
| `npm explain effect` | 0 | 1,63 s | El override reemplaza el pin 3.20.0 de `@prisma/config` |
| `npm ls cross-spawn minimatch --all` | 0 | 1,74 s | `cross-spawn@7.1.2`; `minimatch@11.0.12`; las instancias 3.1.5 se conservan |
| `npm ls prisma @prisma/client @prisma/config @prisma/adapter-pg --all` | 0 | 1,80 s | CLI/Client/Config 7.10.0; adapter-pg 7.9.1 |

Todos los árboles fueron válidos. El JSON completo y salidas de árbol quedaron guardados en `%TEMP%\Publicgana-E3.3B-audit`; no se copiaron al repositorio.

### D. — regresión

`npm run` confirmó que los seis scripts de prueba existen. Los comandos se ejecutaron secuencialmente con Next detenido. La generación de Prisma se comparó con hashes previos de todos los archivos de `app/generated/prisma`: **0 modificados, 0 añadidos, 0 eliminados**.

| Comando | Exit | Duración | Resultado |
|---|---:|---:|---|
| `npx prisma validate` | 0 | 4,10 s | Esquema válido |
| `npx prisma generate` | 0 | 4,77 s | Client 7.10.0 generado; archivos rastreados idénticos |
| `npx next typegen` | 0 | 3,01 s | Tipos generados |
| `npx tsc --noEmit` | 0 | 8,23 s | Sin errores |
| `npm run lint` | 0 | 12,82 s | 0 errores; las mismas 4 advertencias conocidas |
| `npm run test:leads` | 0 | 1,79 s | 25/25 |
| `npm run test:municipalities` | 0 | 1,45 s | 1/1 |
| `npm run test:location-form` | 0 | 1,28 s | 1/1 |
| `npm run test:register` | 0 | 1,71 s | 6/6 |
| `npm run test:security` | 0 | 1,23 s | 8/8; advertencia preexistente `MODULE_TYPELESS_PACKAGE_JSON` de Node |
| `npm run test:authorization` | 0 | 1,79 s | 14/14 |
| `npm run build` | 0 | 14,29 s | Next.js 16.5.1/Turbopack; 25 páginas estáticas generadas |

Total automatizado: **55/55**, cero pruebas fallidas. No se modificó código para ocultar regresiones y no hubo advertencias nuevas de ESLint.

### E. — PostgreSQL y servidor HTTP

La URL de base de datos se clasificó como loopback sin imprimir sus credenciales. PostgreSQL estaba activo en localhost:5432; la conexión TCP pasó. Mediante el adaptador **PrismaPg** se ejecutó `SELECT 1` y se consultó `server_version_num`: **19.0 (190000)**, autenticación correcta, sin P1000 ni ECONNREFUSED. `npx prisma migrate status` terminó con exit 0: encontró 6 migraciones y reportó el esquema actualizado. No se ejecutaron migraciones ni escrituras.

La parte HTTP y la observación de cinco minutos quedaron **bloqueadas**, no fallidas por el cambio de dependencia. Después de la verificación inicial, el puerto 3000 pasó a estar ocupado por un proceso Node del proyecto, PID **3244**, iniciado a las 10:46:11. No fue iniciado por esta fase. Se identificó como Next del mismo proyecto y se dejó intacto; no se consultó, detuvo ni interfirió con ese servidor. No se inició otra instancia en el mismo worktree para evitar concurrencia sobre los artefactos `.next`.

Por este bloqueo no se iniciaron procesos propios de Next en esta fase y no se ejecutaron GET `/`, `/docs`, `/docs/instalacion`, `/api/municipios?contract=2`, el POST duplicado de `/api/leads`, las validaciones HTTP negativas ni la observación de memoria/Turbopack durante cinco minutos. Se confirmó que existe una fila con dominio de correo reservado `example.com` para una eventual prueba de duplicado, pero no se envió el POST. El puerto ocupado y la falta de una prueba HTTP integral impiden declarar cerrada la integración.

### F. — documentación y decisiones actuales

Esta sección registra las evidencias de implementación, seguridad y regresión en el informe. La documentación de la fase está actualizada con el bloqueo HTTP; su cierre final depende de completar E.3.3.E cuando el puerto pueda usarse de forma controlada. Las evidencias de regresión e integración de base de datos se guardaron bajo `%TEMP%\Publicgana-E3.3B-regression` y `%TEMP%\Publicgana-E3.3B-integration`.

| Fase / decisión | Estado | Motivo |
|---|---|---|
| E.3.3.B — implementación | **PASS** | Solo override Effect 3.22.6; comparación idéntica al candidato y `npm ci` aprobado |
| E.3.3.C — auditoría | **PASS** | Cero hallazgos completos/de producción; versiones requeridas confirmadas |
| E.3.3.D — regresión | **PASS** | 55/55, TypeScript y build aprobados; 4 advertencias ESLint conocidas |
| E.3.3.E — PostgreSQL | **PASS** | PrismaPg `SELECT 1`, PostgreSQL 19 y migrate status correctos; solo lectura |
| E.3.3.E — HTTP y observación | **BLOCKED / NOT EXECUTED** | Puerto 3000 ocupado por proceso ajeno de Next del proyecto; no se detuvo |
| E.3.3.F — documentación | **PASS parcial** | Resultados y bloqueo documentados; cierre HTTP pendiente |
| E.3.3 — cierre general | **BLOCKED / NO GO** | Falta integración HTTP controlada y observación de cinco minutos |
| Desarrollo local | **GO con cautela** | Auditorías y regresión limpias; el server de validación HTTP aún no se completa |
| Producción | **NO GO** | No se autoriza producción; falta cierre HTTP y siguen pendientes controles de despliegue/reconciliación indicados previamente |
| E.3.4 / SonarQube | **NOT EXECUTED** | No se inició automáticamente |

No se ejecutaron commits, push, merge, despliegues, migraciones ni cambios de datos. No se detuvo ningún proceso ajeno. Este fue el estado del punto de control anterior a la reanudación; el propietario liberó después el puerto y la continuación se documenta en la sección 14.

### Riesgos residuales, reversión y reevaluación

- El override mantiene un desacople respecto al pin exacto `effect@3.20.0` declarado por `@prisma/config@7.10.0`. El ensayo aislado y la regresión del proyecto pasaron, pero la integración HTTP y la observación prolongada siguen pendientes.
- No se ha demostrado una ruta desde datos HTTP a `Schema.TemplateLiteral`; el riesgo de disponibilidad del CLI/config en contextos de CI o de configuración no confiable requiere control operativo.
- Producción permanece NO GO hasta cerrar la validación HTTP, resolver el proceso Next concurrente de forma autorizada y revisar los controles de despliegue/migraciones pendientes.
- Reconsiderar retirar el override cuando Prisma publique una versión estable compatible cuyo `@prisma/config` dependa de una versión de Effect corregida dentro de su rango oficial. Hacerlo en una fase autorizada independiente, actualizar el árbol mediante npm y repetir auditorías y regresión; no eliminarlo automáticamente.
- **Reversión no ejecutada:** si posteriormente se identifica una regresión atribuible, detener solo procesos iniciados por esa fase, comprobar que no haya cambios concurrentes del usuario y restaurar físicamente `package.json` y `package-lock.json` desde `C:\Users\BRATCINEY\AppData\Local\Temp\Publicgana-E3.3B-backup-20261210-104408`. Verificar los hashes iniciales `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19` y `C847C54FD7AE2C3CF03DDCC2B4D7CD5515F89B2CD095D609F9DAF5156E1B7611`, ejecutar `npm ci` y confirmar la línea base. No restaurar código ni cambios ajenos.

## 14. E.3.3.E reanudada y cierre E.3.3.F — 2026-12-10

### Verificación de reanudación

Tras la confirmación del usuario, el puerto 3000 estaba libre y no había procesos Next.js del proyecto. Rama `upgrade/next-16.5`; PostgreSQL local seguía disponible; `.env` existe y Git lo ignora. `package.json` y `package-lock.json` coincidieron con el candidato mínimo aprobado (`3835C10F7320EC3AA788D9B63A8F5C13A6D746849284986A41EA7DE481810ECA` y `7E6330C6F9ED6EF14CD06C36D9ED81BE8431C5A2F0CE8917DCFF03CF515193FD`). El respaldo físico E.3.3.B seguía presente. Los archivos relevantes de app, esquema/migraciones y Prisma generado no cambiaron desde D.

Auditorías repetidas antes de HTTP: `npm audit` y `npm audit --omit=dev`, exit 0 en ambos, cero hallazgos. El árbol confirmó Effect 3.22.6 override, Prisma CLI/Client/Config 7.10.0, adapter-pg 7.9.1, Next.js 16.5.1, React 19.2.8, `cross-spawn` 7.1.2 y `minimatch` 11.0.12. La auditoría se repitió después del cierre y permaneció en cero.

### Instancia controlada y HTTP

Se inició `npm run dev -- --hostname 127.0.0.1 --port 3000`. Next.js efectivo **16.5.1**, Turbopack; PID del proceso servidor **21436** (launcher 19180). El log anunció “Ready in 790ms”; la primera respuesta health conectada llegó en **3,54 s**. `GET /api/health` devolvió `ok=true`, `database=connected`.

| Solicitud | HTTP | Duración | Resultado |
|---|---:|---:|---|
| `GET /` | 200 | 1.304 ms | PASS |
| `GET /docs` | 200 | 293 ms | PASS |
| `GET /docs/instalacion` | 200 | 907 ms | PASS |
| `GET /api/health` | 200 | 144 ms | PASS; DB conectada |
| `GET /api/municipios?contract=2` | 200 | 76 ms | PASS |
| POST duplicado con el registro sintético D.1.7 existente | 400 | 178 ms | PASS; mensaje de duplicado contractual |
| POST correo inválido | 400 | 27 ms | PASS |
| POST campos obligatorios ausentes | 400 | 25 ms | PASS |
| POST municipio inválido | 400 | 26 ms | PASS |

El correo se obtuvo en memoria únicamente mediante el ID del registro sintético ya autorizado en D.1.7; su valor no se mostró ni registró. Antes y después: **4 leads totales**, una fila para ese registro. No se insertó ni eliminó ningún dato.

### Observación de estabilidad y cierre de proceso

Observación **300,7 s**, con **11 muestras** a 0, 30,3, 60,2, 90,0, 120,2, 150,1, 180,1, 210,1, 240,0, 270,1 y 300,0 segundos:

- GET `/` y `/api/health`: 11/11 respuestas HTTP 200; la base informó `connected` en 11/11.
- PID listener estable 21436; reinicios detectados: 0.
- Errores de logs Prisma/Turbopack, `P1000` y `ECONNREFUSED`: 0.
- Memoria del servidor: **238,9–245,4 MB**; árbol de procesos propio: **455,4–461,9 MB** (7 procesos).
- No se ejecutaron instalaciones, generación Prisma ni build concurrentemente; HMR no se probó porque requiere modificar código.

Se detuvieron únicamente los PIDs del árbol iniciado por esta fase (6868, 21436, 6732, 13472, 13332, 6852 y 19180). Resultado: **puerto 3000 libre**, cero procesos Next residuales del proyecto. El proceso externo anterior no se detuvo por esta ejecución; el usuario lo liberó antes de reanudar.

Después: hashes de manifiestos idénticos al candidato, esquema/migraciones sin cambios, Prisma generado idéntico a sus hashes de D. `git status` conserva exactamente las rutas preexistentes registradas al inicio de E.3.3.B. `git diff --check` terminó con exit 0; Git imprimió avisos LF/CRLF en archivos generados ya modificados, sin autocorrección.

### Decisión definitiva

| Fase / decisión | Estado |
|---|---|
| E.3.3.E — integración | **GO** |
| E.3.3.F — documentación | **GO**; seguridad e integración actualizadas |
| E.3.3 — cierre general | **GO** |
| E.3.4 — preparación | **NOT EXECUTED**; requiere autorización expresa |
| Desarrollo local | **GO con cautela**; 4 advertencias conocidas ESLint y override revisable |
| Producción | **NO GO**; controles de despliegue y reconciliación independientes siguen fuera de esta fase |

El override es revisable, no permanente: retirarlo solo cuando Prisma publique una versión estable cuyo `@prisma/config` use una versión corregida de Effect dentro de su rango oficial. Requiere autorización posterior, actualización con npm, comparación estructural, auditorías y regresión. No se inició E.3.4 ni SonarQube y no se realizaron commits, push, merge, despliegues, migraciones o escrituras de datos.

## 15. E.3.4 — auditorías post-remediación — 2026-12-10

Tras recibir autorización expresa para iniciar E.3.4, se ejecutaron únicamente las auditorías y el análisis del árbol de dependencias previstos. No se instalaron paquetes ni se modificaron manifiestos, código, datos o configuración. La sección 14 conserva el estado histórico del cierre E.3.3, anterior a esta autorización.

| Comando | Exit | Duración | Resultado |
|---|---:|---:|---|
| `npm audit` | 0 | 2,33 s | 0 vulnerabilidades |
| `npm audit --json` | 0 | 2,20 s | 0 info, bajas, moderadas, altas o críticas; 649 dependencias contabilizadas |
| `npm audit --omit=dev` | 0 | 2,20 s | 0 vulnerabilidades |
| `npm audit --omit=dev --json` | 0 | 2,05 s | 0 info, bajas, moderadas, altas o críticas |
| `npm ls effect prisma @prisma/client @prisma/config @prisma/adapter-pg cross-spawn minimatch --all` | 0 | 2,07 s | Árbol válido, sin errores `invalid`/`missing` |

El árbol confirma Effect 3.22.6 como override; Prisma CLI, Client y Config 7.10.0; Next.js 16.5.1; `cross-spawn` 7.1.2 y `minimatch` 11.0.12. `@prisma/adapter-pg` permanece en 7.9.1 (declarado como `^7.9.1`); esta diferencia ya constaba en la línea base y no produjo errores en el árbol ni en la integración PrismaPg/PostgreSQL 19 validada en E.3.3.E. No se actualizó por estar fuera del alcance autorizado.

Los hashes SHA-256 de los manifiestos permanecen iguales a los aprobados en E.3.3: `package.json` `3835C10F7320EC3AA788D9B63A8F5C13A6D746849284986A41EA7DE481810ECA`; `package-lock.json` `7E6330C6F9ED6EF14CD06C36D9ED81BE8431C5A2F0CE8917DCFF03CF515193FD`. Las salidas detalladas se conservaron fuera del repositorio en `%TEMP%\Publicgana-E3.4-audit`. El estado Git ya contenía cambios en archivos de aplicación, Prisma generado, manifiestos y documentación; esta fase no los restauró ni los modificó, salvo esta adenda documental.

| Decisión | Estado |
|---|---|
| E.3.4 — auditorías post-remediación | **GO** |
| E.3.3 — cierre previo | **GO**, sin cambios |
| SonarQube | **NOT EXECUTED** |
| Desarrollo local | **GO con cautela**; mantener seguimiento del override de Effect |
| Producción | **NO GO**; las auditorías limpias no sustituyen los controles de despliegue y reconciliación pendientes |

La retirada del override y cualquier alineación futura de `@prisma/adapter-pg` requieren evaluación y autorización independientes. No se inició otra fase ni SonarQube.

## 16. E.3.5 y E.3.6 — regresión definitiva y cierre — 2026-12-10

### Evolución de hallazgos y alcance

| Fase | Hallazgos npm | Resultado |
|---|---:|---|
| Línea base inicial | 11 (1 crítico, 3 altos, 7 moderados) | Effect y avisos asociados a Prisma, además de hallazgos de otras dependencias |
| E.3.1 | 10 | Corrección de `cross-spawn` |
| E.3.2 | 3 altos | Corrección de `minimatch`; quedaron los avisos relacionados con Effect/Prisma |
| E.3.3 | 0 | Override controlado de Effect 3.22.6, conservando Prisma 7.10.0 |
| E.3.4 | 0 | Auditorías post-remediación completas y de producción |
| E.3.5 | 0 | Confirmado en auditorías JSON completa y `--omit=dev` |

El aviso original tratado fue GHSA-7589-6fvf-x4pw en Effect. Los avisos atribuidos por npm a Prisma/`@prisma/config` eran metavulnerabilidades heredadas de esa dependencia, no tres vulnerabilidades originales o CVE independientes. Las correcciones de `cross-spawn` y `minimatch` permanecen en el árbol. Un resultado cero en `npm audit` solo describe los avisos reconocidos por esa base de datos y no equivale a una garantía de seguridad integral.

### E.3.5 — resultados de verificación

`npx prisma validate`, `npx prisma generate`, `npx next typegen`, `npx tsc --noEmit`, las seis suites y `npm run build` terminaron con código 0. Las suites sumaron **55/55 aprobadas y 0 fallidas**. ESLint terminó con 0 errores y las mismas cuatro advertencias conocidas (Footer/Hero/Navbar por `<img>` y `FaXTwitter` no utilizado); no se detectaron advertencias nuevas. Prisma Client 7.10.0 se generó correctamente.

Las auditorías completas y de producción volvieron a reportar cero vulnerabilidades. `npm ls --all` terminó con código 0 y sin dependencias inválidas o faltantes.

| Comando | Exit | Duración | Resultado |
|---|---:|---:|---|
| `npm audit` | 0 | 2,48 s | 0 vulnerabilidades |
| `npm audit --json` | 0 | 2,09 s | 0 info, bajas, moderadas, altas o críticas |
| `npm audit --omit=dev` | 0 | 1,95 s | 0 vulnerabilidades |
| `npm audit --omit=dev --json` | 0 | 1,88 s | 0 info, bajas, moderadas, altas o críticas |
| `npm ls --all` | 0 | 1,84 s | Sin dependencias inválidas o faltantes |

Versiones efectivas: Next.js 16.5.1; React/React DOM 19.2.8; Prisma CLI/Client/Config 7.10.0; adapter-pg 7.9.1; Effect 3.22.6; `cross-spawn` 7.1.2; `minimatch` 11.0.12; TypeScript 5.9.3; ESLint 9.39.5; Node 26.14.0; npm 11.21.3.

Conexión PostgreSQL de solo lectura: PrismaPg ejecutó `SELECT 1` correctamente y `prisma migrate status` informó seis migraciones encontradas y esquema actualizado. No se aplicaron migraciones, no se modificaron datos y no se ejecutó `db push`. Se reutilizan las evidencias HTTP y de estabilidad E.3.3.E: las dependencias/manifiestos y los archivos relevantes de aplicación, esquema y migraciones permanecen sin cambios desde esa integración; la regresión de esta fase no alteró código de aplicación.

La primera invocación aislada de `tsx -e` no cargó `.env` y falló con `DATABASE_URL no está definida`; se repitió cargando `dotenv/config` y `SELECT 1` pasó. No se imprimió ni copió el valor de la variable, no se cambió `.env` y no se considera fallo de la aplicación.

### Riesgos residuales

- `effect@3.22.6` sigue siendo un override temporal que fuerza la resolución de una dependencia fijada por `@prisma/config`. Retirarlo solo cuando Prisma publique una versión estable que acepte una versión corregida de Effect dentro de su rango oficial; requiere evaluación, autorización, actualización con npm, comparación del lockfile, auditorías y regresión.
- `@prisma/adapter-pg@7.9.1` permanece junto a CLI/Client/Config 7.10.0. No se actualizó; el árbol es válido y PrismaPg/PostgreSQL 19 aprobaron la integración local.
- Permanecen cuatro advertencias ESLint conocidas. HMR no se validó mediante edición de código.
- SonarQube no se inició. La integración web/móvil, reconciliación de migraciones de la fase 3.2.6 y controles de producción continúan pendientes.
- Los resultados de auditoría no cubren vulnerabilidades desconocidas, configuración de despliegue, seguridad de ejecución ni una revisión estática exhaustiva.

### E.3.6.C — Git y propuesta para un commit futuro

Rama `upgrade/next-16.5`. `.env` existe, está ignorado y no está rastreado. Los manifiestos conservan los hashes aprobados: `package.json` `3835C10F7320EC3AA788D9B63A8F5C13A6D746849284986A41EA7DE481810ECA`; `package-lock.json` `7E6330C6F9ED6EF14CD06C36D9ED81BE8431C5A2F0CE8917DCFF03CF515193FD`. No se hizo `git add`; el índice está vacío.

| Categoría | Rutas/estado observado | Tratamiento propuesto |
|---|---|---|
| Actualización Next.js y seguridad | `Publigana/publigana-next/package.json`, `package-lock.json` | Candidatos para revisión de un commit futuro; incluyen Next/eslint-config-next 16.5.1 y override Effect 3.22.6. Revisar transitivas del lockfile antes de staging. |
| Documentación de cierre | `docs/validaciones/next-16.5.1-seguridad.md`, `docs/validaciones/next-16.5.1-integracion.md` | Candidatos para revisión de un commit futuro; actualmente sin seguimiento. |
| Archivos generados | 26 archivos bajo `app/generated/prisma/` | Git los muestra como `M`, pero los hashes blob comparados con rutas relativas correctas de `HEAD` coinciden en 26/26; además, los SHA-256 no cambiaron durante E.3.5. No aparecen cambios de contenido en `git diff --stat`. Excluir de staging y aclarar el estado de Git/LF-CRLF antes de un commit. |
| Cambios preexistentes/no incluidos | `app/components/landing/Footer.tsx`, `AGENTS.md` | Ya estaban modificados al inicio de E.3.5.A; Footer contiene el cambio de texto del usuario y AGENTS las notas de upgrade de Next. Preservar y excluir. |
| Secretos | `.env` | Ignorado y no rastreado; nunca incluir. |

`git diff --stat`/`--numstat` informó cuatro archivos con diferencias de contenido (AGENTS.md, Footer.tsx y los dos manifiestos); `git status --short` también marcó los 26 archivos generados y mostró `docs/validaciones/` sin seguimiento. `git diff --cached --stat` no mostró archivos. `git diff --check` terminó con código 0; Git emitió avisos de conversión LF→CRLF en los archivos generados, sin corrección automática. La propuesta no es autorización para preparar ni crear un commit.

### Reversión y decisiones

Si una regresión posterior se atribuyera al cambio de dependencias, detener procesos propios, comprobar que no haya cambios concurrentes y restaurar únicamente los manifiestos desde el respaldo físico E.3.3.B (`C:\Users\BRATCINEY\AppData\Local\Temp\Publicgana-E3.3B-backup-20261210-104408`); verificar hashes antes/después y ejecutar `npm ci`. No usar `git reset`, no restaurar código ni cambios de usuario y no modificar manualmente el lockfile.

| Decisión | Estado |
|---|---|
| E.3.5 — regresión definitiva | **GO** |
| E.3.6 — cierre de seguridad/documentación | **GO** |
| F — preparación/ejecución de SonarQube | **NOT EXECUTED**; requiere autorización expresa |
| Desarrollo local | **GO con cautela**; override temporal y cuatro advertencias conocidas |
| Preparación para commit | **WARNING**; candidatos identificados, sin staging; resolver el estado de los generados antes de preparar |
| Producción | **NO GO**; controles de producción y reconciliación de migraciones siguen pendientes |

No se ejecutaron instalaciones, actualizaciones, staging, commits, push, merge, migraciones, escrituras de datos ni despliegues.
