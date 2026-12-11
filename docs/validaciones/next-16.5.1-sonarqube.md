# PubliGana — Fase F: SonarQube

**Estado:** informe provisional de diagnóstico  
**Fecha:** 2026-12-10  
**Repositorio:** `Sam1rGuti3rrez/Publicgana`  
**Rama:** `upgrade/next-16.5`  
**Proyecto:** `Publigana/publigana-next`

Este informe cubre F.1/F.2 de solo lectura y F.3, ejecutada tras autorización expresa. No es un análisis SonarQube. F.4 sigue bloqueada por falta de infraestructura local disponible; no se obtuvieron métricas Sonar ni Quality Gate.

## Decisiones resumidas

| Fase | Estado | Motivo |
|---|---|---|
| F.1 — infraestructura | **BLOCKED** | No existe `C:\SonarQube-PubliGana`; puerto 9000 libre, API no disponible y no se encontró Scanner ejecutable |
| F.2 — configuración | **PARTIAL / BLOCKED** | Se encontró configuración existente, pero la API está fuera de línea; edición, perfil, Quality Gate, New Code y existencia actual del proyecto no se verifican |
| F.3 — cobertura | **BLOCKED para LCOV** | 55/55 pruebas pasaron y Node produjo informes nativos por suite; no hay herramienta existente que produzca `lcov.info` |
| F.4 — análisis | **NOT EXECUTED / BLOCKED** | Scanner/servidor/autenticación no disponibles; no se envió código |
| F.5 — evaluación | **NOT EXECUTED** | Sin análisis ni métricas Sonar |
| F.6 — clasificación/cierre | **PARTIAL** | Este informe provisional se creó con autorización; no hay hallazgos Sonar que clasificar |
| F — resultado general | **BLOCKED** | Requiere restaurar infraestructura y resolver cobertura |
| G — preparación | **NOT EXECUTED** | No se inició otra fase |

## F.1 — Diagnóstico de infraestructura

| Control | Evidencia |
|---|---|
| Directorio `C:\SonarQube-PubliGana` | No existe |
| Puerto 9000 | Libre |
| Servicio/proceso SonarQube local | No se encontró servicio ni proceso relacionado |
| API `http://localhost:9000` | No responde; las solicitudes a estado, versión, edición y búsqueda de proyectos fallan al conectar |
| Edición/versión actual | No verificables. El artefacto histórico `.scannerwork/report-task.txt` registra SonarQube `26.11.0.134175` y `projectKey=PubliGana`, con fecha de modificación 2026-07-12; no prueba que ese servidor siga instalado o disponible |
| Proyecto `PubliGana` | La clave está en la configuración y en el artefacto histórico; existencia actual en el servidor no verificable |
| Java en PATH | `1.8.0_513`; compatibilidad con el servidor/Scanner actual no confirmada |
| SonarScanner | `sonar-scanner` no está en PATH; no se encontró ejecutable en las rutas locales comprobadas ni en `SONAR_SCANNER_HOME`/`SONAR_RUNNER_HOME`. La versión histórica 5.1.0 no pudo verificarse como instalación efectiva |
| Autenticación | `SONAR_TOKEN` y `SONAR_LOGIN` no están configurados en el entorno inspeccionado. No se mostró ni consultó ningún secreto |
| Espacio en C: | 330,06 GB libres |
| Docker | El cliente está presente, pero el daemon local no responde |

No se inició, detuvo, instaló ni actualizó ningún servicio. La compatibilidad de Java y Scanner debe verificarse contra las versiones reales cuando la instancia vuelva a estar disponible.

## F.2 — Configuración

Se encontró `Publigana/sonar-project.properties`. No se modificó. Valores relevantes:

- Host: `http://localhost:9000`
- Project key/name: `PubliGana`
- Fuentes configuradas: `publigana-next,publigana-mobile`
- Exclusiones existentes: `node_modules`, `.next`, `dist`, `build`, `coverage`, `.expo`, Prisma generado, declaraciones `.d.ts`, temporales, backups SQL y archivos `.env`.
- No se definen explícitamente `sonar.tests`, rutas LCOV, nombre de rama ni referencia de New Code.

La configuración existente incluye `publigana-mobile`; para el F.4 futuro, el usuario eligió analizar **solo `publigana-next` mediante un override temporal de línea de comandos**, sin modificar esta configuración persistente. No se incluye `publigana-database` en `sonar.sources`. La exclusión de Prisma generado es compatible con los artefactos automáticos; no se propusieron exclusiones de código fuente legítimo.

En `publigana-next`, la única declaración `.d.ts` encontrada es `next-env.d.ts`, generada por Next y ya ignorada por Git; no se encontraron declaraciones personalizadas excluidas por esa regla.

No se encontraron scripts de análisis ni configuración de cobertura en `package.json`; tampoco configuración local de Quality Profile, Quality Gate o New Code. Esos controles son del servidor y no pudieron consultarse. La edición y el soporte de análisis de ramas permanecen desconocidos. No se creará un proyecto alternativo ni se sobrescribirá el análisis histórico de `main`; si la edición no admite ramas, se solicitará autorización antes de cualquier nuevo proyecto.

`tsconfig.json` usa comprobación estricta, `noEmit`, resolución `bundler` e incluye TypeScript/TSX del proyecto y tipos generados por Next; excluye `node_modules`. `.gitignore` excluye `node_modules`, `.next`, `coverage`, `build` y `.env*`.

## F.3 — Cobertura con herramientas existentes

Los seis scripts existentes ejecutan `tsx --test` o el runner nativo de Node. No hay script de cobertura ni están instalados `c8`, `nyc`, `istanbul-lib-coverage` o `v8-to-istanbul`. Node 26.14.0 sí incluye `--experimental-test-coverage`, que produce tablas de texto, pero no LCOV. No existe `coverage/lcov.info` ni se creó el directorio `coverage/`.

Con el runner nativo se ejecutaron las seis suites. Todas terminaron con código 0: **55/55 pruebas aprobadas, cero fallidas**. Las cifras siguientes son los totales que Node imprimió **por suite**, no un agregado del proyecto ni métricas Sonar:

| Suite | Exit | Pruebas | Línea | Rama | Funciones | Archivos en el reporte nativo |
|---|---:|---:|---:|---:|---:|---:|
| `test:leads` | 0 | 25/25 | 98,02 % | 85,34 % | 64,23 % | 10 |
| `test:municipalities` | 0 | 1/1 | 95,88 % | 92,68 % | 96,15 % | 2 |
| `test:location-form` | 0 | 1/1 | 100,00 % | 100,00 % | 100,00 % | 1 |
| `test:register` | 0 | 6/6 | 95,98 % | 80,12 % | 57,81 % | 9 |
| `test:security` | 0 | 8/8 | 79,43 % | 73,08 % | 83,33 % | 2 |
| `test:authorization` | 0 | 14/14 | 95,84 % | 86,14 % | 64,97 % | 14 |

Los conjuntos se solapan y el runner incluye módulos que cada suite cargó; algunos informes contienen Prisma generado, excluido por la configuración Sonar existente. Por ello, no se suman ni se presentan como cobertura combinada o comparable con SonarQube. No se inventó ni generó un LCOV. Una primera invocación por `NODE_OPTIONS` fue rechazada por Node; se ejecutaron correctamente las suites pasando el indicador directamente al CLI, sin editar scripts ni instalar dependencias.

**Bloqueo:** no hay mecanismo instalado que convierta la cobertura en LCOV consumible por Sonar. Alternativas para una autorización posterior: aprobar la incorporación/configuración de una herramienta como `c8`, o aprobar otra herramienta ya disponible que exporte LCOV. Ninguna se instaló ni modificó en esta fase.

## F.4–F.6 — Estado y condiciones para continuar

F.4 fue autorizada condicionalmente, con alcance Next.js únicamente, pero no puede ejecutarse mientras el servidor local y el Scanner sigan ausentes. Se requiere:

1. Restablecer una instancia local autorizada y confirmar su API, versión, edición, proyecto, autenticación disponible y estado de la tarea de procesamiento.
2. Verificar una combinación compatible de Java, SonarQube y Scanner.
3. Resolver cómo generar `lcov.info` con una herramienta aprobada.
4. Usar un override temporal que limite el análisis a `publigana-next`. No cambiar `sonar-project.properties`, crear otro proyecto ni sobrescribir `main` sin autorización separada.

No se obtuvieron Quality Gate, perfiles, New Code, Bugs, Vulnerabilidades, Security Hotspots, fiabilidad, mantenibilidad, duplicación ni deuda técnica. No se clasificaron hallazgos ni se marcaron falsos positivos. Cero hallazgos de npm audit anteriores no equivalen a un resultado Sonar ni a una garantía de seguridad integral.

No se creó ni actualizó otro informe Sonar, ni se cambió código, dependencias, configuración persistente, datos, esquema o migraciones. No se ejecutaron `git add`, commit, push, merge, despliegue o fase G.

## Integridad Git al cierre del diagnóstico

- Rama: `upgrade/next-16.5`.
- SHA-256 de `package.json`: `3835C10F7320EC3AA788D9B63A8F5C13A6D746849284986A41EA7DE481810ECA`.
- SHA-256 de `package-lock.json`: `7E6330C6F9ED6EF14CD06C36D9ED81BE8431C5A2F0CE8917DCFF03CF515193FD`.
- Footer y `AGENTS.md` conservaron sus hashes observados al inicio; no fueron modificados.
- Los 26 archivos generados de Prisma conservaron sus SHA-256 respecto a E.3.5; no hubo diferencias en esquema/migraciones.
- `.env` existe, está ignorado y no está rastreado.
- `git diff --check` terminó con código 0 y avisos LF→CRLF en los archivos generados; no se corrigieron automáticamente.
- No hubo cambios de dependencias ni configuración Sonar persistente durante F.1–F.3.

**Producción: NO GO.** Este informe es provisional y no sustituye el análisis SonarQube, una revisión integral de seguridad ni las aprobaciones operativas pendientes.
