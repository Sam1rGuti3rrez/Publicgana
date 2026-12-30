# Validación de integración — Next.js 16.5.1

> **Registro histórico (2026-12-09 a 2026-12-10):** la versión actual del lockfile es Next.js 16.5.3. Los resultados y decisiones de este informe describen exclusivamente las ejecuciones documentadas aquí y no verifican el estado actual del proyecto.

**Fecha:** 2026-12-09  
**Repositorio:** `Publicgana`  
**Aplicación:** `Publigana/publigana-next`  
**Rama:** `upgrade/next-16.5`

## 1. Resumen ejecutivo

La regresión automatizada y el build bajo Next.js 16.5.1 aprobaron. PostgreSQL 19.0 y PrismaPg conectan correctamente con la base local `publigana`, y el estado de migraciones reportado por Prisma es al día. La API respondió correctamente a las pruebas GET, duplicado y validaciones negativas en una instancia propia cuyo arranque confirmó Next.js 16.5.1. La observación controlada de Turbopack duró 306 segundos, con once ciclos de comprobación sin fallos.

En la validación complementaria D.1.7 (2026-12-09), se confirmó también HTTP 201 y persistencia de un segundo lead sintético autorizado bajo la instancia verificada de Next.js 16.5.1; el reintento con el mismo correo devolvió HTTP 400 y permaneció una sola fila. La limitación pendiente que motivó el NO GO del informe inicial queda resuelta. Los dos registros sintéticos autorizados permanecen en la base y no se eliminaron.

En la continuación autorizada E.3.3.E (2026-12-10), Effect 3.22.6 permaneció estable con Prisma 7.10.0: auditorías completa y de producción en cero, cinco rutas GET y cuatro validaciones POST conformes, PostgreSQL 19 conectado y observación controlada de 300,7 segundos sin reinicios ni errores. El total de leads se mantuvo en cuatro. El cierre E.3.3 recibió GO; producción continúa NO GO.

Durante D.1.7 no se ejecutaron migraciones, cambios de esquema, cambios de autenticación ni auditoría/remediación de seguridad. Las auditorías y la remediación E.3.3 posteriores se documentan en la sección 14. La fase 3.2.6 no se realizó.

## 2. Versiones y entorno verificados

| Componente | Versión/estado |
|---|---|
| Node.js / npm | 26.14.0 / 11.21.3 |
| Next.js / `eslint-config-next` | 16.5.1 / 16.5.1 |
| React / React DOM | 19.2.8 / 19.2.8 |
| Prisma CLI / Client | 7.10.0 / 7.10.0 |
| PostgreSQL | 19.0 |
| Base / esquema | `publigana` / `public`, destino local |
| `.env` | Existe, ignorado por Git y no versionado; variables requeridas presentes, valores no divulgados |

## 3. PostgreSQL y Prisma

- Servicio local PostgreSQL: `Running`; TCP en `localhost:5432`: accesible.
- Autenticación probada mediante `pg` y mediante Prisma Client 7.10.0 con `PrismaPg`. Ambas consultas de metadatos se realizaron en modo de solo lectura.
- `prisma validate`: PASS. `prisma migrate status`: seis migraciones encontradas y “Database schema is up to date”.
- `public.leads` existe. Índices únicos observados: `leads_pkey` sobre `id` y `leads_correo_key` sobre `correo`.
- Extensión presente: `plpgsql` 1.0; `gen_random_uuid()` está disponible.
- No se consultaron filas de usuarios ni datos personales. No se ejecutó ningún comando de migración, `db push` o alteración de esquema.
- El estado de migraciones no prueba que la reconciliación independiente de la fase 3.2.6 esté completa.

## 4. API funcional — dos instancias diferenciadas

### 4.1 Primera ejecución: servidor preexistente (versión no verificada)

Las nueve solicitudes originales fueron aprobadas. El proceso preexistente atendía en el puerto 3000, pero su versión efectiva no pudo verificarse; estos resultados no se atribuyen a Next.js 16.5.1.

| Solicitud | HTTP | Tiempo aproximado |
|---|---:|---:|
| `GET /` | 200 | 107 ms |
| `GET /docs` | 200 | 187 ms |
| `GET /docs/instalacion` | 200 | 1.122 ms |
| `GET /api/municipios?contract=2` | 200 | 23 ms |
| POST lead sintético válido | 201 | 87 ms |
| POST duplicado | 400 | 23 ms |
| POST correo inválido | 400 | 23 ms |
| POST campos obligatorios ausentes | 400 | 20 ms |
| POST municipio inválido | 400 | 20 ms |

La respuesta municipal contenía 1.103 municipios. Una consulta restringida al correo sintético confirmó exactamente una fila con ciudad NUNCHÍA, código 85225, país CO y tipo `usuario`. El correo no se incluye aquí. Esa fila permanece en la base; no se eliminó.

### 4.2 Segunda ejecución: instancia propia Next.js 16.5.1

La instancia propia inició con `npm run dev`, anunció **Next.js 16.5.1 (Turbopack)** y quedó lista en **1.413 ms** (PID 6052). No se repitió el POST válido ni se insertó otro lead.

| Solicitud | HTTP | Tiempo aproximado | Resultado |
|---|---:|---:|---|
| `GET /` | 200 | 2.196 ms | PASS |
| `GET /docs` | 200 | 338 ms | PASS |
| `GET /docs/instalacion` | 200 | 2.176 ms | PASS |
| `GET /api/municipios?contract=2` | 200 | 176 ms | PASS |
| POST duplicado del único registro autorizado | 400 | 532 ms | PASS |
| POST correo inválido | 400 | 78 ms | PASS; no persistió |
| POST campos obligatorios ausentes | 400 | 47 ms | PASS; no persistió |
| POST municipio inválido | 400 | 41 ms | PASS; no persistió |

El duplicado devolvió el mensaje previsto por el contrato. La consulta limitada al registro sintético confirmó que sigue existiendo una fila y que los tres casos inválidos no crearon filas. No hubo escrituras adicionales.

## 5. Regresión automatizada y build

Se ejecutaron secuencialmente con el servidor detenido. Todas las salidas fueron exit 0.

| Comando | Resultado | Duración |
|---|---:|---:|
| `npx prisma validate` | PASS | 3,56 s |
| `npx prisma generate` | PASS | 3,91 s |
| `npx next typegen` | PASS | 2,69 s |
| `npx tsc --noEmit` | PASS | 5,71 s |
| `npm run lint` | PASS, 0 errores | 30,44 s |
| `npm run test:leads` | PASS, 25/25 | 1,98 s |
| `npm run test:municipalities` | PASS, 1/1 | 1,78 s |
| `npm run test:location-form` | PASS, 1/1 | 1,52 s |
| `npm run test:register` | PASS, 6/6 | 1,91 s |
| `npm run test:security` | PASS, 8/8 | 1,93 s |
| `npm run test:authorization` | PASS, 14/14 | 2,40 s |
| `npm run build` | PASS | 16,90 s |

Total: **55/55 pruebas**, igual a la línea base anterior. El build confirmó Next.js 16.5.1, compiló, completó TypeScript, generó 25 páginas estáticas y enumeró las rutas API. ESLint conservó las cuatro advertencias preexistentes (tres usos de `<img>` y un import no usado). La prueba de seguridad conserva la advertencia de Node sobre el tipo de módulo de `package.json`. No se modificó código para silenciar avisos.

## 6. Estabilidad de Turbopack

Observación de la instancia propia Next.js 16.5.1: **07:43:44–07:48:50 -05:00**, **306,1 segundos**, once muestras, separadas por unos 30 segundos.

- En cada muestra, `GET /api/health` respondió HTTP 200 con base conectada; el POST duplicado respondió 400.
- Fallos de health: 0/11. Fallos de duplicado: 0/11.
- Latencia observada de health: 87,5–1.202,6 ms; la primera muestra incluyó calentamiento. Las demás estuvieron entre 87,5 y 237,8 ms.
- Latencia del duplicado: 38,7–128,5 ms.
- Memoria combinada aproximada del proceso servidor y su padre: 333,7–336,4 MB.
- Un único entrypoint de servidor Next del proyecto durante las muestras.
- Los logs no mostraron `P1000`, `ECONNREFUSED` ni errores de autenticación PostgreSQL, ni advertencia de actualizaciones frecuentes de archivos.
- HMR no se probó porque implicaría modificar código fuente, para lo que no se dio autorización.
- El proceso de validación fue detenido por PID; luego se confirmó el puerto 3000 libre.

## 7. AGENTS.md, archivos generados y Git

- [`Publigana/publigana-next/AGENTS.md`](../../Publigana/publigana-next/AGENTS.md): las instrucciones originales permanecen intactas; Next añadió un bloque de ocho líneas de recordatorios. Propuesta: incluir ese bloque en un futuro commit si el equipo quiere mantener instrucciones de agente específicas de la versión; no descartar silenciosamente el cambio generado.
- Los **26** archivos de `app/generated/prisma` aparecen como modificados en `git status`, pero su contenido byte a byte coincide con `HEAD` (26/26 idénticos). `git diff --numstat` no reportó líneas de contenido distintas.
- `git ls-files --eol`: índice y worktree `i/lf`, `w/lf`; atributos de texto/EOL no especificados para el archivo examinado. `core.autocrlf=true` proviene de configuración existente y no se cambió.
- Git continúa mostrando esos archivos como `.M` en el estado porcelain pese a hashes idénticos y diffs de contenido vacíos. La causa exacta de esta discrepancia de estado/metadatos no se confirmó; no se ejecutó `git update-index`, `reset`, `restore` ni `checkout`.
- `schema.prisma` y el directorio de migraciones no tienen cambios.
- `.env` está ignorado y no está versionado.
- Los cambios de `package.json` fijan Next.js y `eslint-config-next` a 16.5.1. El lockfile refleja la actualización aprobada y sus transitivas.
- También existe un cambio ajeno a esta validación en [`Footer.tsx`](../../Publigana/publigana-next/app/components/landing/Footer.tsx): texto de copyright actualizado a 2027. Se preservó sin editar.
- `git diff --check`: exit 0; Git imprimió avisos de conversión LF/CRLF para archivos Prisma, aunque los bytes comparados con `HEAD` coinciden.

## 8. Incidencias y riesgos pendientes

- `ECONNREFUSED` y P1000 fueron reportados antes; en esta ejecución PostgreSQL, `pg`, PrismaPg, health checks y el POST sintético anterior funcionaron. No se observaron de nuevo en los logs disponibles.
- La persistencia 201 se verificó en la instancia preexistente, de versión no comprobable; no se repitió en 16.5.1 para respetar la restricción de no insertar otro registro válido.
- El informe de auditoría anterior registró 1 vulnerabilidad crítica, 3 altas y 7 moderadas (4 críticas/altas en el árbol de producción). No se volvió a ejecutar auditoría aquí ni se aplicaron remediaciones; la evaluación corresponde a E.2.
- La fase de reconciliación de migraciones 3.2.6 sigue independiente y pendiente.
- No se conectó a producción, no se ejecutaron migraciones, y no se hicieron cambios en `publigana-mobile` ni `publigana-database`.

## 9. Matriz de decisión

| Control | Estado | Evidencia |
|---|---|---|
| PostgreSQL local y PrismaPg | PASS | Consultas de solo lectura y health checks |
| API GET y validaciones negativas en Next 16.5.1 | PASS | 8/8 solicitudes; ningún registro adicional |
| POST duplicado en Next 16.5.1 | PASS | HTTP 400, mensaje contractual |
| POST válido HTTP 201 bajo Next 16.5.1 | BLOCKED | No autorizado un segundo lead válido |
| Regresión automatizada | PASS | 55/55 |
| TypeScript | PASS | Exit 0 |
| ESLint | WARNING | 0 errores; 4 advertencias conocidas |
| Build | PASS | Exit 0 |
| Turbopack, observación de 5 minutos | PASS | 306,1 s; 11/11 health y duplicado |
| HMR | NOT EXECUTED | Requeriría modificar código |
| Sin migraciones ni cambios de esquema | PASS | Estado Git limpio para esos paths; sin comandos de migración |
| Git: archivos Prisma generados | WARNING | Bytes idénticos; índice/worktree siguen marcados `.M` |
| Informe persistente | PASS | Este documento |

**Decisiones registradas al cierre del informe inicial:** D.1.6 **NO GO** por el POST 201 aún no probado en la instancia 16.5.1; D.1 **NO GO**; E.2 **no iniciada**; desarrollo local **GO con cautela**; producción **NO GO** por vulnerabilidades críticas/altas y reconciliación de migraciones pendiente. La adenda D.1.7 siguiente actualiza estas decisiones con la evidencia nueva.

## 10. Adenda D.1.7 — 2026-12-09

### 10.1 Verificación y arranque controlado

- Rama `upgrade/next-16.5`; al inicio, puerto 3000 libre y ningún proceso Next del proyecto activo.
- Versiones instaladas verificadas: Next.js 16.5.1, Prisma CLI/Client 7.10.0. PostgreSQL local estaba `Running` y TCP 5432 accesible.
- `DATABASE_URL` y `JWT_SECRET` presentes, sin mostrar valores. `.env` ignorado y no versionado.
- La instancia iniciada mediante `npm run dev` anunció **Next.js 16.5.1 (Turbopack)** en `http://localhost:3000`; PID del proceso servidor **22376**, lista en **1.379 ms**.
- `GET /api/health`: HTTP 200, `database: connected`; tiempo total observado 2.476 ms. La línea de log de Next registró la ruta como 200.

### 10.2 POST válido, persistencia y duplicado

Se inspeccionó el contrato vigente de `POST /api/leads`. Se generó un correo único `example.com` con prefijo distinto al del primer registro; el valor exacto no se conserva en este informe.

| Operación | Resultado | Evidencia |
|---|---|---|
| POST válido | **HTTP 201**, 404 ms | Respuesta JSON con `id`, `nombre`, `correo`, `ciudad`, `tipoUsuario`; el correo devuelto coincidió con el enviado |
| Identificador nuevo | PASS | `96b385ca-6c6c-49b3-92b5-7100a3eee795` |
| Consulta PostgreSQL restringida al correo exacto de esta prueba | **1 fila** | El mismo ID; ciudad NUNCHÍA, país CO, municipio 85225, tipo `usuario` |
| POST repetido con el mismo cuerpo/correo | **HTTP 400**, 27 ms | Mensaje contractual: “Este correo electrónico ya está registrado. Usa otro correo.” |
| Consulta PostgreSQL posterior al duplicado | **1 fila** | Sin inserción adicional |

El log de la instancia registró `POST /api/leads 201` y luego `POST /api/leads 400`. No se repitió la creación válida ni aparecieron errores `P1000` o `ECONNREFUSED`. El informe D.1.6 ya documenta el primer lead sintético autorizado; esta ejecución verificó el segundo. Ambos permanecen en PostgreSQL y ninguno fue eliminado.

### 10.3 Auditoría de cierre

- Se detuvo únicamente el PID 22376, iniciado para esta validación. Luego: puerto 3000 libre y cero procesos Next residuales del proyecto.
- `package.json` y `package-lock.json` conservaron la actualización aprobada; no se modificaron durante D.1.7. Versiones efectivas: Next.js y `eslint-config-next` 16.5.1, React/React DOM 19.2.8, Prisma CLI/Client 7.10.0.
- `schema.prisma` y migraciones sin diferencias; no se ejecutaron migraciones ni comandos de escritura de esquema.
- `.env` continuó ignorado/no versionado. `Footer.tsx` y `AGENTS.md` conservaron sus cambios preexistentes.
- Los 26 archivos generados de Prisma siguen marcados en Git, pero comparación byte a byte contra `HEAD`: **26/26 idénticos**. No se modificaron para corregir los avisos LF/CRLF.
- `git diff --check`: exit 0; Git imprimió avisos de conversión LF/CRLF ya observados. El único cambio de documentación de esta ejecución es esta adenda. No hubo otros cambios de código ni dependencias.
- HMR continúa **NOT EXECUTED** porque habría requerido modificar código fuente; se considera limitación no bloqueante para este cierre.

### 10.4 Matriz y decisiones finales

| Control | Estado | Evidencia |
|---|---|---|
| D.1.7.A: estado de entorno y protección de secretos | PASS | Rama correcta, puerto libre, ningún servidor previo, versiones/variables confirmadas sin divulgar valores |
| D.1.7.B: instancia verificada | PASS | Next.js 16.5.1, Turbopack, PID 22376, lista en 1.379 ms; health 200 y DB conectada |
| D.1.7.C: creación HTTP 201 | PASS | 404 ms; respuesta conforme al contrato |
| Persistencia del segundo lead autorizado | PASS | Una fila exacta; ID y campos coincidentes |
| D.1.7.D: control de duplicado | PASS | HTTP 400 contractual; continúa una única fila |
| Errores P1000 / ECONNREFUSED | PASS | No observados en los logs de esta ejecución |
| Regresión aprobada previamente | PASS | 55/55 pruebas; TypeScript y build aprobados en D.1.6 |
| ESLint | WARNING | 0 errores; 4 advertencias preexistentes |
| HMR | NOT EXECUTED | Requería cambio de código; no bloquea este cierre |
| Estado final de Git / archivos generados | WARNING | Sin cambios inesperados; 26 archivos Prisma marcados, pero byte-idénticos a `HEAD`; avisos LF/CRLF |
| Vulnerabilidades críticas/altas | WARNING | Auditoría previa pendiente de diagnóstico/remediación en E.2 |
| Reconciliación de migraciones 3.2.6 | BLOCKED | Fase independiente continúa pendiente; `migrate status` no la cierra |

**Decisiones finales:** D.1.7 **GO**. Cierre D.1.6 **GO**. Cierre D.1 **GO**. Autorización técnica para iniciar E.2 **GO**, pero E.2 **no iniciada** y requiere aprobación expresa antes de comenzar. Desarrollo local **GO con cautela**. Producción **NO GO** mientras sigan pendientes las vulnerabilidades críticas/altas y la reconciliación de migraciones.

## 11. Adenda de seguridad E.3.1 — 2026-12-10

- Se completó la fase E.2 de diagnóstico y se creó el informe [next-16.5.1-seguridad.md](./next-16.5.1-seguridad.md).
- Por autorización expresa, se resolvió `cross-spawn` a **7.1.2** mediante lockfile. El manifiesto `package.json` permaneció idéntico (SHA-256 `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19`); Prisma CLI/Client permanecen 7.10.0.
- npm añadió seis entradas `inBundle` de Tailwind al refrescar el lockfile; fueron retiradas para acotar el cambio. El numstat previo era 362/181 y el final es 365/184, delta de +3/-3 correspondiente al registro de `cross-spawn`. `npm ci` finalizó con exit 0 en 72,90 s; `npm ls cross-spawn --all` confirmó ambas cadenas (`eslint` y `Prisma/@prisma/dev`) con 7.1.2.
- Auditorías finales: `npm audit --json` exit 1 con 10 entradas (0 críticas, 3 altas, 7 moderadas); `npm audit --omit=dev --json` exit 1 con 3 altas. Se eliminó el hallazgo crítico de `cross-spawn`; los tres avisos altos restantes pertenecen a `effect`/`@prisma/config`/`prisma`, y las moderadas a `minimatch`/`typescript-eslint`.
- Regresión sobre la instalación limpia: Prisma validate, Next typegen, TypeScript, lint y build terminaron con exit 0; **55/55 pruebas** aprobadas. Lint conserva 4 advertencias preexistentes y la prueba de seguridad una advertencia de módulo de Node. `prisma generate` no se ejecutó para no modificar artefactos Prisma.
- `schema.prisma` y migraciones no cambiaron. Los 26 archivos rastreados generados de Prisma siguen byte-idénticos a `HEAD`; `.env` permanece ignorado/no versionado. No se conectó a producción, no se migró ni modificó la base.
- `git diff --check`: exit 0 con advertencias LF/CRLF preexistentes. Se preservaron `Footer.tsx`, `AGENTS.md` y los demás cambios previos.

| Decisión | Estado |
|---|---|
| Cierre diagnóstico E.2 | GO |
| Remediación E.3.1 (`cross-spawn`) | GO |
| E.3.2 (`minimatch`) | NO GO / no autorizada |
| E.3.3 (`effect`/Prisma) | NO GO / no autorizada |
| Desarrollo local | GO con cautela |
| Producción | NO GO: tres avisos altos de producción y reconciliación de migraciones pendiente |

## 12. Adenda E.3.1 complementaria y bloqueo inicial E.3.2 — 2026-12-10

- Antes de ejecutar generación o actualización se creó el respaldo físico `C:\Users\BRATCINEY\AppData\Local\Temp\Publicgana-E3.2-backup-20261210-085103`. Los SHA-256 de `package.json` y `package-lock.json` coincidieron con las copias; también se guardó el estado Git y el inventario hash de los archivos Prisma.
- `npx prisma validate`, `npx prisma generate`, `npx next typegen` y `npx tsc --noEmit` terminaron con exit 0. La generación de Prisma 7.10.0 no cambió ninguno de los 26 archivos generados respecto a su hash previo.
- La instancia de integración fue Next.js 16.5.1 con Turbopack (PID 9292, arranque en 1,031 s). GET `/`, `/docs`, `/api/municipios?contract=2` y `/api/health` devolvieron HTTP 200. Health confirmó la lectura PostgreSQL vía PrismaPg (`database=connected`); no hubo escrituras ni errores P1000/ECONNREFUSED. Se detuvo el PID propio y se verificó puerto 3000 libre.
- El diagnóstico encontró `typescript-eslint@8.66.0` y `minimatch@10.2.6`. Los metadatos de `typescript-eslint@8.75.0` y `minimatch@11.0.12` son compatibles con Next 16.5.1, ESLint 9.39.5, TypeScript 5.9.3 y Node 26.14.0. Auditoría previa: 10 hallazgos completos (0 críticos, 3 altos, 7 moderados) y 3 altos en producción.
- El dry-run fue insuficiente (cero cambios reportados). El ensayo aislado con copias mostró 7 entradas nuevas: la dependencia requerida `@isaacs/nonrecursive-glob-match` y seis entradas `inBundle` opcionales de Tailwind fuera del alcance, además de los cambios esperados en TypeScript-ESLint/minimatch. Se detuvo antes de actualizar el proyecto: no se ejecutaron `npm update` real ni `npm ci`.
- Por autorización del usuario, se investigaron tres alternativas aisladas: npm 11 con `--omit=optional` repitió las seis entradas Tailwind; `npm install --package-lock-only --save=false typescript-eslint@8.75.0` no actualizó el árbol; npm 10.9.4 mantuvo las entradas Tailwind y produjo 58 metadatos de plataforma modificados. Ninguna estrategia cumplió el alcance.
- En ese punto inicial, `package.json` y `package-lock.json` mantenían los hashes del respaldo y no se habían cambiado dependencias. La continuación posterior, autorizada por el usuario para incluir seis entradas Tailwind, se documenta en la sección 13.

| Decisión | Estado |
|---|---|
| Cierre complementario E.3.1 | GO |
| E.3.2 en el punto de bloqueo inicial | BLOCKED / NO GO: entradas Tailwind ajenas observadas en ensayo aislado |
| E.3.3 (Effect/Prisma) | NO GO / no iniciada |
| Desarrollo local | GO con cautela; avisos npm pendientes |
| Producción | NO GO: 3 avisos altos de producción y reconciliación de migraciones pendiente |

No se eliminó manualmente ninguna entrada de lockfile ni se revirtieron los cambios previos del worktree.

## 13. E.3.2 — continuación autorizada y cierre — 2026-12-10

- Tras la investigación aislada, el usuario autorizó expresamente incluir las seis entradas opcionales `inBundle` de Tailwind. Se ejecutó `npm update typescript-eslint --package-lock-only --save=false`: exit 0.
- Comparación estructural frente al respaldo físico: **7 añadidas, 0 eliminadas, 15 modificadas**. Las 7 nuevas son `@isaacs/nonrecursive-glob-match` (dependencia requerida de minimatch 11) y seis entradas Tailwind autorizadas. Las 15 modificaciones corresponden a `typescript-eslint` y paquetes `@typescript-eslint` (8.66.0 → 8.75.0), `minimatch` (10.2.6 → 11.0.12), `ignore` (7.0.6 → 7.0.17), `brace-expansion` (5.0.12 → 5.1.4) y `semver` (7.8.5 → 7.8.6), incluidas sus resoluciones e integridades. No hubo eliminaciones ni modificaciones adicionales.
- `package.json` conservó el SHA-256 `9064A667C3DAF5E25B91FF6A4E342A477D05A3143E2D6D59B9186EFF1DB6AF19`; el `package-lock.json` final es `C847C54FD7AE2C3CF03DDCC2B4D7CD5515F89B2CD095D609F9DAF5156E1B7611`. Se mantuvo la copia verificable previa en `%TEMP%\Publicgana-E3.2-backup-20261210-085103`.
- `npm ci`: PASS, exit 0, 68,25 s; 526 paquetes añadidos y 527 auditados. `npm ls` confirmó `typescript-eslint@8.75.0`, `minimatch@11.0.12`, `cross-spawn@7.1.2`, Prisma CLI/Client 7.10.0 y Effect 3.20.0.
- Auditorías posteriores: árbol completo 3 altas, 0 moderadas, 0 críticas (exit 1 por los 3 avisos altos); auditoría `--omit=dev` también 3 altas. Desaparecieron los avisos moderados de minimatch/typescript-eslint. Permanecen los tres altos de Effect/Prisma.
- Regresión: Prisma validate, Prisma generate, Next typegen, TypeScript, lint y build terminaron con exit 0. **55/55 pruebas** pasaron. Lint conserva cero errores y cuatro advertencias preexistentes; no aparecieron advertencias nuevas. Los 26 archivos generados de Prisma no variaron frente a sus hashes antes de la regresión.
- Integración local: Next.js 16.5.1/Turbopack inició en 986 ms (PID 18308). GET `/`, `/docs`, `/docs/instalacion`, `/api/municipios?contract=2` y `/api/health`: HTTP 200. Health confirmó PostgreSQL conectado mediante lectura PrismaPg. Sin escrituras ni errores P1000/ECONNREFUSED. El PID propio se detuvo y el puerto 3000 quedó libre.
- `git diff --check`: exit 0 con avisos LF/CRLF preexistentes. No se modificaron código fuente, Footer.tsx, AGENTS.md, esquema, migraciones ni datos durante E.3.2; los cambios de esos archivos que aparecen en Git son previos. No se creó commit ni se conectó con producción.

| Decisión final | Estado |
|---|---|
| Cierre complementario E.3.1 | GO |
| E.3.2 — remediación minimatch | **GO** |
| E.3.3 — Effect/Prisma | NO GO / NOT EXECUTED; requiere autorización independiente |
| Desarrollo local | GO con cautela; quedan 3 avisos altos de Effect/Prisma |
| Producción | **NO GO**: 3 avisos altos en producción y reconciliación de migraciones pendiente |

Para revertir únicamente E.3.2, usar la copia física de manifiestos indicada arriba y comprobar sus hashes; no usar `git reset`, `git restore` ni borrar entradas del lockfile manualmente.

## 14. E.3.3.E — integración final y cierre — 2026-12-10

### Estado y versiones

Tras la liberación manual previa del puerto, se verificó 3000 libre y ningún proceso Next.js residual. Rama `upgrade/next-16.5`. El respaldo de E.3.3.B seguía presente; `package.json`/`package-lock.json` coincidían byte a byte con el candidato Effect 3.22.6. SHA-256 finales: `package.json` `3835C10F7320EC3AA788D9B63A8F5C13A6D746849284986A41EA7DE481810ECA`; lockfile `7E6330C6F9ED6EF14CD06C36D9ED81BE8431C5A2F0CE8917DCFF03CF515193FD`. `.env` está ignorado por Git; no se imprimieron valores.

| Componente | Versión/estado |
|---|---|
| Node.js / npm | 26.14.0 / 11.21.3 |
| Next.js / React / React DOM | 16.5.1 / 19.2.8 / 19.2.8 |
| Prisma CLI / Client / Config | 7.10.0 / 7.10.0 / 7.10.0 |
| PrismaPg adapter | 7.9.1 |
| Effect | 3.22.6, override explícito |
| `cross-spawn` / `minimatch` afectado | 7.1.2 / 11.0.12 |
| PostgreSQL | 19.0 local |

`npm audit` y `npm audit --omit=dev` repetidos antes y después de HTTP: exit 0, cero vulnerabilidades. `npm ls` confirmó las versiones anteriores. Se mantienen las instancias `minimatch@3.1.5` fuera de los rangos vulnerables.

### Servidor y solicitudes

Se inició `npm run dev -- --hostname 127.0.0.1 --port 3000`. Next.js efectivo 16.5.1 con Turbopack; PID del servidor **21436**, launcher **19180**. El log anunció Ready en **790 ms** y el primer health conectado llegó en **3,54 s**.

| Solicitud | HTTP | Duración | Resultado |
|---|---:|---:|---|
| `GET /` | 200 | 1.304 ms | PASS |
| `GET /docs` | 200 | 293 ms | PASS |
| `GET /docs/instalacion` | 200 | 907 ms | PASS |
| `GET /api/health` | 200 | 144 ms | PASS; `database=connected` |
| `GET /api/municipios?contract=2` | 200 | 76 ms | PASS |
| POST duplicado del lead sintético D.1.7 | 400 | 178 ms | PASS; mensaje contractual |
| POST con correo inválido | 400 | 27 ms | PASS |
| POST sin campos obligatorios | 400 | 25 ms | PASS |
| POST con municipio inválido | 400 | 26 ms | PASS |

Se confirmó antes del POST que el registro sintético D.1.7 existía; su correo se obtuvo en memoria usando el registro ya autorizado, sin imprimirlo ni registrarlo. La tabla tenía **4 leads** antes y después y el registro sintético seguía siendo una única fila. No hubo escrituras ni eliminaciones.

### PostgreSQL y estabilidad

PostgreSQL local continuó accesible. PrismaPg ya había ejecutado `SELECT 1` contra el servidor 19.0; durante la integración, el endpoint de salud confirmó la conexión en cada muestra. El estado de migraciones previamente comprobado reportó seis migraciones al día; no se ejecutaron migraciones ni `db push`.

La instancia se observó durante **300,7 s**, con **11 muestras** a 0, 30,3, 60,2, 90,0, 120,2, 150,1, 180,1, 210,1, 240,0, 270,1 y 300,0 segundos.

- `/` y `/api/health`: 11/11 respuestas HTTP 200; DB conectada 11/11.
- Listener PID 21436 estable; reinicios: 0.
- Logs: cero errores de Prisma/Turbopack, P1000 o ECONNREFUSED.
- Memoria del servidor: **238,9–245,4 MB**; árbol de procesos propio: **455,4–461,9 MB** (7 procesos).
- No se ejecutaron builds, instalaciones ni generación Prisma simultáneamente. HMR no se probó porque requiere modificar código.

Se detuvo el árbol de procesos iniciado para esta fase, únicamente mediante sus PIDs específicos. Después: puerto 3000 libre y ningún proceso Next del proyecto. Los hashes de ambos manifiestos siguieron coincidiendo con el candidato. Los archivos generados de Prisma conservaron sus hashes previos; esquema y migraciones no cambiaron. El estado Git conservó exactamente las rutas preexistentes; no hubo modificaciones de código fuente.

`git diff --check` terminó con exit 0. Se emitieron avisos de conversión LF/CRLF en los archivos Prisma previamente marcados; no se hicieron correcciones automáticas.

### Decisiones

| Control | Estado |
|---|---|
| E.3.3.E — HTTP, PostgreSQL y estabilidad | **GO** |
| E.3.3.F — documentación seguridad/integración | **GO** |
| E.3.3 — cierre general | **GO** |
| Desarrollo local | **GO con cautela**; el override Effect es revisable y ESLint conserva 4 advertencias conocidas |
| Producción | **NO GO**; quedan fuera de este alcance la aprobación de despliegue y la reconciliación independiente de migraciones |
| E.3.4 / SonarQube | **NOT EXECUTED**; requieren autorización expresa |

No se ejecutaron commits, push, merge, despliegues, migraciones o escrituras de datos. El override de Effect debe retirarse solo cuando Prisma publique una versión estable de `@prisma/config` con Effect corregido dentro de su rango oficial; hacerlo requerirá autorización, actualización controlada, comparación del lockfile y repetir auditorías y regresión.

## 15. E.3.5 — regresión definitiva y verificación funcional — 2026-12-10

### Verificación previa

Se confirmó rama `upgrade/next-16.5`, puerto 3000 libre, ningún proceso Next.js del proyecto, PostgreSQL local accesible por TCP y `.env` ignorado/no rastreado. Los manifiestos siguieron coincidiendo con el candidato aprobado: SHA-256 `package.json` `3835C10F7320EC3AA788D9B63A8F5C13A6D746849284986A41EA7DE481810ECA`; `package-lock.json` `7E6330C6F9ED6EF14CD06C36D9ED81BE8431C5A2F0CE8917DCFF03CF515193FD`. Estaban presentes los respaldos físicos E.3.2, E.3.3.A y E.3.3.B. No hubo diferencias en esquema Prisma ni migraciones.

### Regresión secuencial

Se verificaron los seis scripts de prueba en `package.json`; no existen otras suites automatizadas declaradas. Todos los comandos terminaron con código 0:

| Comando | Exit | Duración | Pruebas |
|---|---:|---:|---:|
| `npx prisma validate` | 0 | 4,84 s | Esquema válido |
| `npx prisma generate` | 0 | 4,48 s | Prisma Client 7.10.0 generado |
| `npx next typegen` | 0 | 2,86 s | Tipos generados |
| `npx tsc --noEmit` | 0 | 7,44 s | Sin errores |
| `npm run lint` | 0 | 13,03 s | 0 errores; 4 advertencias conocidas |
| `npm run test:leads` | 0 | 1,63 s | 25/25 |
| `npm run test:municipalities` | 0 | 1,49 s | 1/1 |
| `npm run test:location-form` | 0 | 1,21 s | 1/1 |
| `npm run test:register` | 0 | 1,75 s | 6/6 |
| `npm run test:security` | 0 | 1,04 s | 8/8 |
| `npm run test:authorization` | 0 | 1,51 s | 14/14 |
| `npm run build` | 0 | 13,50 s | Build exitoso |

Total: **55/55 pruebas aprobadas, cero fallidas**. Las cuatro advertencias ESLint son las conocidas: `<img>` en Footer, Hero y Navbar, y `FaXTwitter` sin uso en SocialNetworks; no aparecieron errores ni advertencias nuevas. Los 26 archivos de Prisma Client conservaron sus SHA-256 entre antes/después de `prisma generate`.

### Dependencias y PostgreSQL

`npm audit`, `npm audit --json`, `npm audit --omit=dev` y `npm audit --omit=dev --json` terminaron con exit 0 y **cero vulnerabilidades** en ambas modalidades. `npm ls --all` y el árbol de las dependencias aprobadas terminaron con exit 0, sin paquetes inválidos o faltantes.

| Componente | Versión confirmada |
|---|---|
| Node.js / npm | 26.14.0 / 11.21.3 |
| Next.js | 16.5.1 |
| React / React DOM | 19.2.8 / 19.2.8 |
| Prisma CLI / Client / Config | 7.10.0 / 7.10.0 / 7.10.0 |
| Prisma Adapter PG | 7.9.1 |
| Effect | 3.22.6, override conservado |
| `cross-spawn` / `minimatch` | 7.1.2 / 11.0.12 |
| TypeScript / ESLint | 5.9.3 / 9.39.5 |

Una conexión de solo lectura mediante la instancia PrismaPg de la aplicación devolvió `SELECT 1` (`[{ "result": 1 }]`). `npx prisma migrate status` encontró seis migraciones y confirmó que el esquema está al día. No se ejecutaron migraciones, `db push`, escrituras ni eliminación de datos.

La primera invocación aislada de `tsx -e` no cargó `.env` automáticamente y devolvió `DATABASE_URL no está definida`; al cargar `dotenv/config` explícitamente, la consulta pasó. No se imprimieron ni alteraron credenciales.

### Integración HTTP y estabilidad reutilizadas

Se mantienen válidas las evidencias E.3.3.E: GET `/`, `/docs`, `/docs/instalacion`, `/api/health`, `/api/municipios?contract=2` y cuatro validaciones POST (nueve controles en total) aprobaron; PostgreSQL 19 estuvo conectado mediante PrismaPg. La observación de 300,7 segundos terminó con 11/11 muestras aprobadas, sin reinicios ni errores de Prisma/Turbopack, P1000 o ECONNREFUSED. No se repitió porque manifiestos/dependencias, código de aplicación, esquema y migraciones relevantes no cambiaron desde esa integración. HMR no se comprobó mediante edición de código. No se inició un servidor durante E.3.5.

### Auditoría Git y propuesta para commit

`git diff --check` terminó con exit 0, sin errores de whitespace; Git mostró avisos LF→CRLF para los archivos generados, sin autocorrección. `git diff --cached --stat` estuvo vacío. `git status --short` lista cambios existentes en AGENTS.md, Footer.tsx, 26 archivos generados y los dos manifiestos, además de `docs/validaciones/` sin seguimiento. Footer y AGENTS ya estaban modificados al inicio de E.3.5.A y no se tocaron.

Los 26 archivos generados aparecen como `M` en `git status`, pero sus blobs de trabajo comparados contra `HEAD` coinciden en 26/26, no tienen diferencias de contenido en `git diff --stat` y permanecieron idénticos durante E.3.5. Se excluyen del futuro staging hasta aclarar el indicador y los avisos LF/CRLF. Propuesta para revisión de un commit futuro: solo `package.json`, `package-lock.json` y ambos informes `docs/validaciones/next-16.5.1-{seguridad,integracion}.md`; excluir Footer, AGENTS, los generados y `.env`. No se hizo `git add` ni commit.

### Decisión E.3.5/E.3.6

| Control | Estado |
|---|---|
| E.3.5 — regresión, auditorías y conexión local | **GO** |
| Evidencia HTTP/estabilidad de E.3.3.E | **VÁLIDA Y REUTILIZADA** |
| E.3.6 — cierre documental de seguridad | **GO**; riesgos y estado Git consolidados en el informe de seguridad |
| F — SonarQube | **NOT EXECUTED**; requiere autorización expresa |
| Desarrollo local | **GO con cautela** |
| Preparación para commit | **WARNING**; candidatos identificados, sin staging |
| Producción | **NO GO**; controles de producción y reconciliación de migraciones pendientes |

No se modificaron dependencias, código fuente, esquema, migraciones, credenciales ni datos. No se ejecutaron instalaciones, commits, push, merge, despliegues ni SonarQube.
