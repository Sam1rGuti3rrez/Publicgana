export type DocTable = {
  headers: string[];
  rows: string[][];
};

export type DocBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "table"; table: DocTable }
  | { kind: "code"; language: string; code: string }
  | { kind: "callout"; title: string; text: string; tone?: "note" | "warning" };

export type DocSection = {
  id: string;
  title: string;
  blocks: DocBlock[];
};

export type DocPage = {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  keywords: string[];
  sections: DocSection[];
};

export const docsPages: DocPage[] = [
  {
    slug: "introduccion",
    title: "Documentación técnica",
    eyebrow: "PubliGana / Manual del proyecto",
    description:
      "Una guía práctica para entender la plataforma, preparar el entorno y trabajar con sus módulos web, móvil y de datos.",
    keywords: ["inicio", "overview", "proyecto", "stack", "visión", "resumen"],
    sections: [
      {
        id: "que-es-publigana",
        title: "¿Qué es PubliGana?",
        blocks: [
          {
            kind: "paragraph",
            text: "PubliGana busca conectar negocios con personas que promocionan campañas. Este repositorio contiene una web Next.js con Route Handlers, una app Expo y un esquema Prisma para PostgreSQL. Hoy la web implementa landing, leads, registro/login y un dashboard administrativo; la app móvil conecta los flujos de autenticación y presenta pantallas de dominio que en gran parte siguen siendo demostrativas.",
          },
          {
            kind: "callout",
            title: "Estado del producto",
            text: "El dashboard web consulta datos reales mediante Prisma, pero no ofrece administración CRUD de campañas o sorteos. En móvil, varias vistas usan datos locales y el formulario de campaña solo muestra una alerta. Los modelos Prisma de campañas, pagos, publicaciones y sorteos no implican que existan operaciones o endpoints para esos flujos.",
          },
        ],
      },
      {
        id: "tecnologias",
        title: "Tecnologías",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Tecnología", "Declarada en package.json", "Resuelta en lockfile / node_modules"],
              rows: [
                ["Next.js", "^16.5.3", "16.5.3"],
                ["React / React DOM web", "19.2.8 / 19.2.8", "19.2.8 / 19.2.8"],
                ["TypeScript web", "^5", "5.9.3"],
                ["Tailwind CSS", "^4", "4.3.3"],
                ["Prisma CLI / Client / adapter-pg", "^7.9.1 / ^7.10.0 / ^7.9.1", "7.10.1 / 7.10.0 / 7.9.1"],
                ["Driver PostgreSQL pg", "^8.23.0", "8.23.0"],
                ["Expo / Expo Router", "~57.0.34 / ~57.0.32", "57.0.34 / 57.0.32"],
                ["React Native / React móvil", "0.86.3 / 19.2.3", "0.86.3 / 19.2.3"],
                ["TypeScript móvil", "~6.0.3", "6.0.3"],
                ["ESLint / eslint-config-next", "^9 / 16.5.1", "9.39.5 / 16.5.1"],
                ["PostgreSQL servidor", "No fijada por el manifiesto", "No se determina desde el lockfile"],
                ["Node.js / npm", "Sin versión exacta fijada", "No se resuelven como dependencias del lockfile"],
              ],
            },
          },
          {
            kind: "paragraph",
            text: "package.json expresa versiones exactas o rangos declarados; los lockfiles fijan las versiones resueltas y los paquetes presentes en node_modules coinciden con esas versiones bloqueadas. El esquema usa PostgreSQL, pero no fija la versión del servidor. Node.js y npm tampoco tienen versión exacta de proyecto ni se pudo consultar el runtime desde este entorno: Next.js requiere Node >=20.9; Prisma CLI/Client admiten ^20.19, ^22.12 o >=24, y React Native requiere ^20.19.4, ^22.13.0, ^24.3.0 o >=25. Se detectó que eslint-config-next está en 16.5.1 mientras Next.js está en 16.5.3; no se cambian dependencias desde esta guía.",
          },
        ],
      },
      {
        id: "mapa-documentacion",
        title: "Explorar la guía",
        blocks: [
          {
            kind: "list",
            items: [
              "Instalación: dependencias, variables de entorno y comandos locales.",
              "Arquitectura: límites entre Next.js, Expo y PostgreSQL.",
              "Frontend y backend: rutas, componentes y comportamiento implementado.",
              "Datos y módulos: modelos Prisma y madurez real de cada dominio.",
              "Referencia: scripts, variables y resolución de problemas frecuentes.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "instalacion",
    title: "Instalación y configuración",
    eyebrow: "01 / Puesta en marcha",
    description:
      "Instala cada aplicación desde su carpeta y configura PostgreSQL sin guardar secretos en Git.",
    keywords: ["setup", "npm", "DATABASE_URL", "JWT_SECRET", "migración", "build"],
    sections: [
      {
        id: "requisitos",
        title: "Requisitos",
        blocks: [
          {
            kind: "list",
            items: [
              "Una versión de Node.js compatible con los engines de las dependencias bloqueadas. El proyecto no fija la versión de Node.js ni de npm, y no se pudo verificar una instalación activa en este entorno.",
              "PostgreSQL accesible para operaciones de Prisma. El repositorio declara el proveedor PostgreSQL, pero no fija la versión del servidor; confirma host y credenciales con quien administra la base.",
              "Para compilar o ejecutar móvil nativo, instala y configura las herramientas correspondientes a Expo, Android o iOS.",
            ],
          },
        ],
      },
      {
        id: "instalar-dependencias",
        title: "Instalar dependencias",
        blocks: [
          {
            kind: "paragraph",
            text: "La raíz Git no tiene un package.json. Ejecuta npm ci por separado en los dos proyectos; cada uno mantiene su propio lockfile.",
          },
          {
            kind: "code",
            language: "bash",
            code: "cd Publigana/publigana-next\nnpm ci\n\ncd ../publigana-mobile\nnpm ci",
          },
        ],
      },
      {
        id: "variables-entorno",
        title: "Variables de entorno",
        blocks: [
          {
            kind: "paragraph",
            text: "Crea publigana-next/.env localmente con DATABASE_URL, JWT_SECRET y WEB_ORIGIN. Sustituye los marcadores por valores de tu entorno; no son credenciales reales. El .gitignore de la web excluye .env*.",
          },
          {
            kind: "code",
            language: "dotenv",
            code: "DATABASE_URL=\"postgresql://USUARIO:CONTRASENA@HOST:PUERTO/BASE?schema=public\"\nJWT_SECRET=\"SECRETO_ALEATORIO_LARGO\"\nWEB_ORIGIN=\"http://localhost:3000\"",
          },
          {
            kind: "paragraph",
            text: "Para móvil, define opcionalmente EXPO_PUBLIC_API_URL en el entorno del proyecto Expo, por ejemplo http://HOST_ACCESIBLE:3000/api. En producción usa el dominio HTTPS de la API. Esta variable se incorpora al cliente y no debe contener secretos.",
          },
          {
            kind: "callout",
            title: "Mantén los secretos fuera del cliente",
            text: "DATABASE_URL, JWT_SECRET y WEB_ORIGIN pertenecen al servidor web; no las expongas como variables EXPO_PUBLIC_ ni las incluyas en componentes cliente. El móvil admite EXPO_PUBLIC_API_URL; si no se define, usa http://10.0.2.2:3000/api en Android y http://localhost:3000/api en otras plataformas. Esa URL es configuración pública del cliente, no un secreto.",
            tone: "warning",
          },
        ],
      },
      {
        id: "postgres-prisma",
        title: "PostgreSQL y Prisma",
        blocks: [
          {
            kind: "paragraph",
            text: "prisma.config.ts carga dotenv/config y exige DATABASE_URL para los comandos CLI. El cliente genera código en app/generated/prisma y usa el adaptador @prisma/adapter-pg. Comprueba qué base y qué procedimiento de migración corresponden a tu entorno antes de alterar datos.",
          },
          {
            kind: "code",
            language: "bash",
            code: "npx prisma validate\nnpx prisma generate",
          },
          {
            kind: "callout",
            title: "Dos fuentes de SQL",
            text: "El repositorio contiene varias migraciones Prisma, un historial Flyway modelado y SQL separado en publigana-database. No se ha confirmado su equivalencia con una base existente. No ejecutes migrate dev, migrate deploy, migrate resolve, db push ni reset contra una base compartida hasta reconciliar historial, destino y respaldo.",
            tone: "warning",
          },
        ],
      },
      {
        id: "ejecucion-build",
        title: "Desarrollo y producción",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Comando", "Resultado"],
              rows: [
                ["npm run dev", "Inicia Next.js en desarrollo."],
                ["npm run lint", "Ejecuta ESLint en la web."],
                ["npx tsc --noEmit", "Comprueba TypeScript; no es un script npm."],
                ["npm run build", "Compila producción; requiere JWT_SECRET con la validación actual."],
                ["npm run start", "Sirve el build de producción."],
                ["npm run test:leads", "Pruebas de validación y creación de leads."],
                ["npm run test:municipalities", "Pruebas del catálogo municipal."],
                ["npm run test:location-form", "Pruebas del formulario de ubicación."],
                ["npm run test:register", "Pruebas de registro."],
                ["npm run test:security", "Pruebas de sesión y seguridad."],
                ["npm run test:authorization", "Pruebas de roles, permisos y políticas."],
                ["npm run update:divipola", "Actualiza el catálogo desde el script del proyecto; revisa el diff antes de conservarlo."],
                ["cd ../publigana-mobile && npm start", "Inicia Expo desde la carpeta móvil."],
                ["cd ../publigana-mobile && npm run android", "Inicia Expo para Android."],
                ["cd ../publigana-mobile && npm run ios", "Inicia Expo para iOS."],
                ["cd ../publigana-mobile && npm run web", "Inicia Expo para web."],
                ["cd ../publigana-mobile && npm run lint", "Ejecuta Expo lint en el proyecto móvil."],
              ],
            },
          },
          {
            kind: "paragraph",
            text: "El manifiesto móvil no declara scripts de tests, build ni typecheck; sí define start, reset-project, android, ios, web y lint. Configura EXPO_PUBLIC_API_URL si el servidor no es accesible desde el host por defecto. No se encontró una versión npm fijada.",
          },
        ],
      },
      {
        id: "problemas-frecuentes",
        title: "Problemas frecuentes",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Síntoma", "Revisión"],
              rows: [
                ["Prisma no resuelve DATABASE_URL", "Revisa .env en publigana-next y que Prisma CLI se ejecute desde esa carpeta."],
                ["El build no encuentra JWT_SECRET", "Configura el secreto de servidor en el entorno antes de ejecutar npm run build."],
                ["Health devuelve disconnected", "Revisa conectividad, permisos y existencia de la tabla rol; evita imprimir la URL en logs."],
                ["El móvil no conecta", "Comprueba EXPO_PUBLIC_API_URL o el host por defecto para Android/emulador y confirma que el servidor sea alcanzable desde el dispositivo."],
              ],
            },
          },
        ],
      },
    ],
  },
  {
    slug: "arquitectura",
    title: "Arquitectura",
    eyebrow: "02 / Sistema",
    description:
      "Una vista de los límites entre la web, los Route Handlers, el cliente móvil y PostgreSQL.",
    keywords: ["carpetas", "flujo", "modular", "server", "client", "adapter"],
    sections: [
      {
        id: "raiz-repositorio",
        title: "Estructura del repositorio",
        blocks: [
          {
            kind: "code",
            language: "text",
            code: "Publicgana/\n├── docs/\n└── Publigana/\n    ├── publigana-next/\n    │   ├── app/\n    │   │   ├── api/\n    │   │   ├── components/\n    │   │   ├── dashboard/\n    │   │   ├── docs/\n    │   │   └── lib/\n    │   └── prisma/\n    ├── publigana-mobile/\n    │   └── src/\n    │       ├── app/\n    │       ├── components/\n    │       ├── context/\n    │       └── services/\n    └── publigana-database/",
          },
          {
            kind: "paragraph",
            text: "No hay package.json en la raíz Git. Web y móvil se instalan, ejecutan y validan desde sus respectivas carpetas.",
          },
        ],
      },
      {
        id: "flujo-servidor",
        title: "Flujo de datos web",
        blocks: [
          {
            kind: "list",
            items: [
              "Los Server Components y Client Components viven bajo app/; el formulario de contacto, por ejemplo, llama al endpoint de leads.",
              "Los Route Handlers implementan operaciones HTTP bajo app/api.",
              "Los handlers obtienen el cliente mediante getPrisma() cuando necesitan consultar datos.",
              "PrismaPg conecta Prisma Client con PostgreSQL usando DATABASE_URL; no se configura el adaptador dentro del navegador.",
              "El cliente móvil consume la API HTTP y no conecta directamente a PostgreSQL.",
              "La mayoría de componentes web son Server Components por defecto. Los componentes interactivos declaran use client; no hay un contexto global ni hooks personalizados en la web.",
              "Expo Router organiza las pantallas en publigana-mobile/src/app; app.json activa typedRoutes y React Compiler.",
            ],
          },
          {
            kind: "code",
            language: "text",
            code: "Navegador ──> Next.js App Router ──> Route Handler\n                                      │\n                                      └─> getPrisma() ─> PrismaPg ─> PostgreSQL\n\nExpo / React Native ── HTTP JSON ──> Route Handler",
          },
        ],
      },
      {
        id: "modulos-web",
        title: "Módulos web",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Directorio", "Responsabilidad observada"],
              rows: [
                ["app/", "Páginas, layouts y rutas del App Router."],
                ["app/api/", "Route Handlers de autenticación, usuarios, health, leads y prueba de rol."],
                ["app/components/landing/", "Secciones reutilizables de la landing pública."],
                ["app/lib/", "Inicialización de Prisma, JWT y helpers de autorización."],
                ["app/generated/prisma/", "Prisma Client generado; no editar manualmente."],
                ["prisma/", "Esquema, migraciones y seed."],
              ],
            },
          },
        ],
      },
      {
        id: "limites-confirmados",
        title: "Límites confirmados y pendientes",
        blocks: [
          {
            kind: "paragraph",
            text: "El cliente móvil integra autenticación y perfil con la API web. Los módulos de campañas, empresa, promotor y usuario no tienen servicios de dominio implementados actualmente; las pantallas de campaña/ganancias usan datos locales o simulan acciones. Los modelos y permisos definidos en código no demuestran procesos o endpoints operativos.",
          },
          {
            kind: "callout",
            title: "Pendiente",
            text: "Determinar la fuente de verdad entre migraciones Prisma y los scripts SQL de publigana-database; revisar también el host PostgreSQL y las direcciones de API por entorno.",
          },
        ],
      },
    ],
  },
  {
    slug: "frontend",
    title: "Frontend web",
    eyebrow: "03 / Experiencia web",
    description:
      "Rutas de página, componentes reutilizables, estilos, estado local y comunicación con los Route Handlers.",
    keywords: ["App Router", "React", "Tailwind", "formularios", "client component", "layout"],
    sections: [
      {
        id: "rutas-y-layouts",
        title: "App Router y páginas",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Ruta", "Implementación"],
              rows: [
                ["/", "Landing ensamblada desde app/page.tsx y componentes de landing."],
                ["/admin/login", "Formulario cliente que inicia sesión por POST /api/auth/login."],
                ["/dashboard", "Página Server Component protegida en servidor; consulta métricas y actividad con Prisma."],
                ["/demo", "Página que incrusta public/simulador/app-demo.html en un iframe; es una demostración."],
                ["/docs", "Guía técnica integrada en la aplicación."],
              ],
            },
          },
          {
            kind: "paragraph",
            text: "app/layout.tsx es el layout raíz, define español, metadata y fuentes. La documentación reutiliza ese layout y añade su propio shell de navegación sin duplicar el documento HTML.",
          },
        ],
      },
      {
        id: "componentes-y-estilos",
        title: "Componentes y estilos",
        blocks: [
          {
            kind: "list",
            items: [
              "La landing agrupa secciones en app/components/landing.",
              "Tailwind CSS 4 se carga con @import \"tailwindcss\" y @tailwindcss/postcss.",
              "app/layout.tsx define Geist y Geist Mono; los estilos globales y la landing usan Tailwind CSS.",
              "react-icons ya está instalado y se reutiliza para acciones de navegación y búsqueda.",
              "La sección /docs encapsula sus estilos en CSS Modules para no alterar la landing ni el dashboard.",
            ],
          },
        ],
      },
      {
        id: "formularios-y-estado",
        title: "Formularios y estado",
        blocks: [
          {
            kind: "paragraph",
            text: "El formulario de interés es un Client Component con estado React local; carga departamentos y municipios/distritos DIVIPOLA, exige selección vinculada y confirmación de residencia, y permite indicar una localidad opcional no verificada. Envía ambos códigos oficiales a POST /api/leads; el servidor valida su relación antes de consultar o crear el lead. DIVIPOLA no valida barrios, localidades, corregimientos o veredas.",
          },
          {
            kind: "callout",
            title: "Dashboard",
            text: "El dashboard se ejecuta en servidor: requireAdminPage() valida la cookie administrativa y Prisma consulta usuarios, empresas, campañas, sorteos, registros recientes y crecimiento. GrowthChart recibe esos datos desde el servidor. El menú tiene apartados deshabilitados para módulos aún no implementados; no existe CRUD de campañas o sorteos.",
            tone: "warning",
          },
        ],
      },
      {
        id: "accesibilidad-responsive",
        title: "Diseño adaptable y accesibilidad",
        blocks: [
          {
            kind: "list",
            items: [
              "El nav existente ya implementa menú móvil y retorno de foco al cerrar con Escape.",
              "En /docs, el sidebar pasa a drawer móvil, la búsqueda admite teclado y los enlaces tienen estados focus-visible.",
              "Los artículos usan encabezados jerárquicos, anchors identificables, tablas semánticas y regiones etiquetadas.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "backend",
    title: "Backend y API",
    eyebrow: "04 / Route Handlers",
    description:
      "Contratos observados en las rutas existentes, límites de validación y reglas de autenticación.",
    keywords: ["API", "endpoint", "JWT", "bcrypt", "roles", "CORS", "validación"],
    sections: [
      {
        id: "rutas-existentes",
        title: "Rutas implementadas",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Método y ruta", "Uso observado", "Acceso"],
              rows: [
                ["POST /api/auth/register", "Registra promotor o negocio con residencia en Colombia declarada; crea empresa para negocio.", "Público"],
                ["POST /api/auth/login", "Comprueba bcrypt, actualiza último acceso y emite JWT.", "Público"],
                ["GET /api/auth/session", "Devuelve el perfil administrativo autenticado.", "ADMIN; Bearer o cookie"],
                ["POST /api/auth/logout", "Expira la cookie administrativa si el origen es confiable.", "Origen web confiable"],
                ["GET /api/usuarios/me", "Devuelve el perfil de la cuenta activa.", "PROFILE_VIEW_OWN; Bearer o cookie"],
                ["GET /api/usuarios", "Lista campos seleccionados de usuarios.", "USERS_LIST (solo ADMIN); Bearer o cookie"],
                ["GET /api/health", "Prueba una consulta a Rol.", "Público"],
                ["POST /api/leads", "Valida código municipal DIVIPOLA y crea un lead.", "Público"],
                ["GET /api/municipios", "Devuelve departamentos y municipios/distritos DIVIPOLA con códigos oficiales.", "Público"],
                ["GET /api/test/admin", "Comprueba autorización ADMIN.", "ADMIN; Bearer o cookie"],
              ],
            },
          },
        ],
      },
      {
        id: "validacion-errores",
        title: "Validación y errores",
        blocks: [
          {
            kind: "list",
            items: [
              "Registro acepta rol promotor o negocio, exige correo, contraseña, teléfono, countryCode CO, residencia confirmada, y códigos de departamento y municipio/distrito con relación válida en DIVIPOLA; la localidad es opcional, texto limitado y no prueba ubicación. Exige nombres/apellidos o nombreEmpresa/NIT según rol y una contraseña de al menos 8 caracteres. La API valida la ubicación independientemente del cliente.",
              "Leads exige nombre, correo con formato básico, tipoUsuario igual a usuario o negocio, countryCode CO, residencyConfirmed=true y códigos DIVIPOLA relacionados. Si se envía ciudad, debe coincidir con el nombre oficial; localidad es opcional y no se geovalida. El servidor persiste los códigos y el nombre canónicos. El correo duplicado conserva su control y la colisión de unicidad devuelve 409.",
              "Login diferencia ausencia de credenciales (400) de credenciales no válidas (401). Errores internos normalmente devuelven 500.",
              "El endpoint de leads rechaza JSON inválido con 400. No hay un validador de esquema común.",
              "CORS se configura por ruta: leads permite cualquier origen; registro y login declaran el origen de desarrollo http://localhost:8081. No hay una política global confirmada.",
            ],
          },
        ],
      },
      {
        id: "autenticacion-autorizacion",
        title: "Autenticación y permisos",
        blocks: [
          {
            kind: "paragraph",
            text: "JWT_SECRET firma y verifica access tokens (1 hora) y refresh tokens (7 días). No hay endpoint de renovación ni revocación. La cookie publigana_admin_session es HttpOnly, SameSite=Lax y Secure en producción; la página del dashboard verifica ADMIN en servidor. Los handlers de sesión y prueba de rol también exigen ADMIN; /api/usuarios aplica USERS_LIST y /api/usuarios/me aplica PROFILE_VIEW_OWN. getRequestToken acepta Bearer o cookie.",
          },
          {
            kind: "callout",
            title: "Revisión antes de producción",
            text: "La matriz de permisos y las políticas de propiedad están en código, pero solo los permisos de los endpoints de usuarios y las comprobaciones ADMIN descritas aquí se aplican en rutas actuales. Las reglas para empresas/campañas no están conectadas a endpoints de dominio; no se debe inferir que esas operaciones estén disponibles.",
            tone: "warning",
          },
        ],
      },
      {
        id: "operaciones-negocio",
        title: "Operaciones de negocio confirmadas",
        blocks: [
          {
            kind: "list",
            items: [
              "Registro crea usuario y, si corresponde, empresa dentro de una transacción Prisma.",
              "Login verifica el hash con bcrypt y persiste ultimoAcceso.",
              "Leads realiza una consulta por correo antes de crear el registro.",
              "No se encontraron Route Handlers CRUD para campañas, premios, sorteos, publicaciones o participaciones.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "base-de-datos",
    title: "Base de datos y Prisma",
    eyebrow: "05 / Persistencia",
    description:
      "PostgreSQL, adaptador PrismaPg, modelos, cardinalidades y migraciones disponibles en el repositorio.",
    keywords: ["Prisma", "PostgreSQL", "getPrisma", "modelo", "migraciones", "CRUD", "SQL"],
    sections: [
      {
        id: "configuracion-prisma",
        title: "Configuración del cliente",
        blocks: [
          {
            kind: "paragraph",
            text: "prisma/schema.prisma declara provider postgresql y genera Prisma Client en app/generated/prisma. Según package.json y package-lock.json: Prisma CLI ^7.9.1 resuelto a 7.10.1, @prisma/client ^7.10.0 resuelto a 7.10.0 y @prisma/adapter-pg ^7.9.1 resuelto a 7.9.1. app/lib/prisma.ts exporta getPrisma(), valida DATABASE_URL al invocarse y crea PrismaPg; en desarrollo reutiliza una instancia global.",
          },
          {
            kind: "code",
            language: "typescript",
            code: "import { getPrisma } from \"@/app/lib/prisma\";\n\nexport async function findUserByEmail(correo: string) {\n  const prisma = getPrisma();\n\n  return prisma.usuario.findUnique({\n    where: { correo },\n    include: { rol: true },\n  });\n}",
          },
          {
            kind: "callout",
            title: "Solo servidor",
            text: "No importes getPrisma desde Client Components. El adaptador pg y DATABASE_URL pertenecen al servidor y no deben empaquetarse en navegador.",
            tone: "warning",
          },
        ],
      },
      {
        id: "inventario-modelos",
        title: "Inventario de modelos",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Modelo", "Claves/campos relevantes", "Relaciones declaradas"],
              rows: [
                ["Rol", "idRol; nombre único", "Usuarios"],
                ["Usuario", "id UUID; correo único; activo; rolId; countryCode CO, municipalityCode DIVIPOLA y localidad opcional para altas nuevas", "Rol, empresa, campañas, participación, ganadores, notificaciones, auditorías"],
                ["CategoriaEmpresa", "idCategoria BigInt; nombre único", "Empresas"],
                ["Empresa", "idEmpresa BigInt; NIT único", "Categoría empresa opcional, usuario opcional, publicaciones"],
                ["Categoria", "id UUID; nombre único", "Campañas"],
                ["RedSocial", "id UUID; nombre único", "Campanias mediante CampaniaRedSocial"],
                ["Campania", "id UUID; fechas; activa", "Creador Usuario, Categoria, redes, participaciones, premios, Sorteo opcional"],
                ["CampaniaRedSocial", "Clave compuesta campaniaId/redSocialId", "Campania y RedSocial"],
                ["Premio", "id UUID; cantidadDisponible", "Campania, ganadores"],
                ["Participacion", "id UUID; codigoParticipacion único", "Usuario, Campania, evidencias"],
                ["EvidenciaParticipacion", "id UUID; urlArchivo", "Participacion"],
                ["Sorteo", "id UUID; campaniaId único", "Campania, ganadores"],
                ["Ganador", "id UUID; fechaSeleccion", "Sorteo, Usuario y Premio"],
                ["Notificacion", "id UUID; leida", "Usuario"],
                ["Auditoria", "id UUID; entidadId", "Usuario responsable opcional"],
                ["publicacion", "id UUID; empresa_id", "Empresa"],
                ["flyway_schema_history", "installed_rank; success", "Sin relaciones Prisma"],
                ["leads", "id UUID; correo único; countryCode CO, municipalityCode DIVIPOLA y localidad opcional en altas nuevas", "Sin relaciones Prisma"],
              ],
            },
          },
        ],
      },
      {
        id: "relaciones-integridad",
        title: "Relaciones e integridad",
        blocks: [
          {
            kind: "list",
            items: [
              "CampaniaRedSocial modela una relación muchos-a-muchos con clave primaria compuesta.",
              "Sorteo.campaniaId es único: el esquema limita a un sorteo por campaña.",
              "Empresa puede tener referencias opcionales a Usuario y CategoriaEmpresa; Auditoria.usuarioResponsableId también es opcional.",
              "No hay enums Prisma: roles, estados y tipos se representan como String.",
              "La línea base SQL declara foreign keys ON DELETE NO ACTION y ON UPDATE NO ACTION.",
            ],
          },
        ],
      },
      {
        id: "migraciones-consultas",
        title: "Migraciones y consultas",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Migración", "Cambios observados"],
              rows: [
                ["0_baseline", "Crea esquema public, tablas, claves, índices y relaciones iniciales."],
                ["20260920030123_init", "Añade nit, leads, flyway_schema_history y cambia columnas/índices."],
                ["20261013000000_user_colombian_residency", "Añade country_code opcional a usuario con CHECK para CO o NULL."],
                ["20261013000001_lead_colombian_residency", "Añade country_code opcional a leads con CHECK para CO o NULL."],
                ["20261013000002_colombian_municipalities", "Añade municipality_code opcional a usuario y leads con CHECK de código y país."],
                ["20261013000003_optional_location_detail", "Añade locality VARCHAR(150) nullable a usuario y leads; no modifica datos existentes."],
              ],
            },
          },
          {
            kind: "code",
            language: "typescript",
            code: "await fetch(\"/api/leads\", {\n  method: \"POST\",\n  headers: { \"Content-Type\": \"application/json\" },\n  body: JSON.stringify({\n    nombre,\n    correo,\n    tipoUsuario,\n    countryCode: \"CO\",\n    residencyConfirmed: true,\n    departmentCode,\n    municipalityCode,\n  }),\n});",
          },
          {
            kind: "callout",
            title: "Módulos no equivalen a CRUD",
            text: "Los modelos de campañas, publicaciones, sorteos y otros dominios están en el esquema, pero no se encontraron endpoints CRUD que los operen. Los archivos SQL paralelos tampoco se han verificado como sincronizados con Prisma.",
            tone: "warning",
          },
        ],
      },
    ],
  },
  {
    slug: "modulos",
    title: "Módulos funcionales",
    eyebrow: "06 / Estado por dominio",
    description:
      "Qué entidades y flujos existen hoy, y cuáles son solo estructura de datos o pantallas de demostración.",
    keywords: ["usuario", "rol", "campaña", "empresa", "red social", "premio", "sorteo", "lead"],
    sections: [
      {
        id: "estado-modulos",
        title: "Matriz de madurez",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Dominio", "Evidencia", "Estado observado"],
              rows: [
                ["Usuarios y roles", "Usuario/Rol en Prisma; registro, login, sesión ADMIN, /usuarios/me y listado de usuarios.", "Registro y autenticación implementados; autorización por rol/permisos aplicada en endpoints de usuario, sesión y prueba ADMIN."],
                ["Empresas", "Modelo Empresa; registro de negocio crea Empresa en una transacción.", "Alta básica implementada; no hay endpoints CRUD de empresa."],
                ["Dashboard web", "Consultas Prisma en /dashboard para conteos, actividad, campañas y crecimiento.", "Métricas reales de lectura; los apartados CRUD del menú administrativo siguen deshabilitados."],
                ["Categorías", "Categoria y CategoriaEmpresa en Prisma.", "Modelo; endpoints no encontrados."],
                ["Campañas", "Campania y CampaniaRedSocial; pantallas móviles con datos locales y formulario que solo muestra una alerta.", "Esquema y UI demostrativa; no hay endpoints de dominio ni creación persistida."],
                ["Participaciones/evidencias", "Participacion y EvidenciaParticipacion.", "Modelo; endpoints no encontrados."],
                ["Premios, sorteos y ganadores", "Premio, Sorteo y Ganador.", "Modelos; flujo de sorteo no encontrado."],
                ["Notificaciones y auditoría", "Notificacion y Auditoria.", "Modelos; servicios/endpoints no encontrados."],
                ["Publicaciones", "publicacion y relación con Empresa.", "Modelo; endpoints de publicación no encontrados."],
                ["Leads", "Formulario landing y POST /api/leads.", "Creación, municipio DIVIPOLA validado en servidor y unicidad de correo."],
                ["Promotor y ganancias móvil", "Pantallas con datos de muestra; servicios de dominio vacíos.", "Prototipo visual; no consulta ni registra participaciones o ganancias en API."],
                ["Redes, pagos y sorteos", "Modelos Prisma y contenido de marketing.", "Integraciones y operaciones de negocio no implementadas en los Route Handlers encontrados."],
              ],
            },
          },
        ],
      },
      {
        id: "roles-reales",
        title: "Roles que aparecen en el código",
        blocks: [
          {
            kind: "list",
            items: [
              "La tabla Rol almacena nombre como String único; no existe enum de roles.",
              "La autenticación reconoce ADMIN, PROMOTOR y NEGOCIO; el registro público solo acepta promotor y negocio. Rol.nombre es String, no enum.",
              "El código asigna permisos por rol, pero las rutas actuales solo aplican USERS_LIST, PROFILE_VIEW_OWN y las comprobaciones explícitas de ADMIN. Las políticas de propiedad de campañas y empresas no están conectadas a endpoints.",
              "AuthContext traduce PROMOTOR/NEGOCIO a promotor/empresa para la UI móvil. Ese estado de interfaz no reemplaza la autorización del backend.",
            ],
          },
          {
            kind: "callout",
            title: "Pendiente de contrato",
            text: "No confundas navegación o roles de interfaz con permisos de servidor: los apartados móviles de campañas y ganancias no demuestran acceso a datos ni operaciones persistidas.",
            tone: "warning",
          },
        ],
      },
      {
        id: "modulos-moviles",
        title: "Qué usa el cliente móvil",
        blocks: [
          {
            kind: "paragraph",
            text: "AuthService conecta registro, login y consulta del usuario actual; AuthContext restaura la sesión con /api/usuarios/me y guarda tokens. En nativo usa Expo SecureStore y en web localStorage. Los servicios de campañas, empresa, promotor y usuario están vacíos; varias pantallas usan constantes locales y el formulario de campaña solo muestra una alerta, sin persistir.",
          },
        ],
      },
    ],
  },
  {
    slug: "referencia",
    title: "Referencia técnica",
    eyebrow: "07 / Consulta rápida",
    description:
      "Scripts reales, variables de servidor, funciones centrales y guía de diagnóstico.",
    keywords: ["comandos", "scripts", "getPrisma", "DATABASE_URL", "JWT_SECRET", "troubleshooting"],
    sections: [
      {
        id: "scripts-web",
        title: "Scripts y comandos disponibles",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Comando", "Descripción"],
              rows: [
                ["npm run dev", "Inicia Next.js en desarrollo."],
                ["npm run build", "Compila producción; configura las variables que requiere la app, incluida JWT_SECRET."],
                ["npm run start", "Sirve un build generado."],
                ["npm run lint", "Ejecuta ESLint."],
                ["npx tsc --noEmit", "Comprueba TypeScript; comando directo, no es script npm."],
                ["npm run test:leads", "Ejecuta pruebas del registro de leads."],
                ["npm run test:municipalities", "Ejecuta pruebas del catálogo municipal."],
                ["npm run test:location-form", "Ejecuta pruebas del estado del formulario de ubicación."],
                ["npm run test:register", "Ejecuta pruebas de registro."],
                ["npm run test:security", "Ejecuta pruebas de sesión y seguridad."],
                ["npm run test:authorization", "Ejecuta pruebas de permisos y políticas."],
                ["npm run update:divipola", "Actualiza el catálogo; revisa el diff antes de conservarlo."],
                ["npx prisma validate", "Valida el schema; prisma.config.ts requiere DATABASE_URL."],
                ["npx prisma generate", "Genera Prisma Client; prisma.config.ts requiere DATABASE_URL."],
                ["npm start (móvil)", "Inicia Expo desde publigana-mobile."],
                ["npm run android (móvil)", "Inicia Expo para Android."],
                ["npm run ios (móvil)", "Inicia Expo para iOS."],
                ["npm run web (móvil)", "Inicia Expo para web."],
                ["npm run lint (móvil)", "Ejecuta Expo lint."],
              ],
            },
          },
        ],
      },
      {
        id: "variables-servidor",
        title: "Variables de entorno",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Nombre", "Consumidor", "Exposición"],
              rows: [
                ["DATABASE_URL", "Prisma config y PrismaPg", "Solo servidor; no versionar."],
                ["JWT_SECRET", "app/lib/jwt.ts", "Solo servidor; secreto aleatorio y privado."],
                ["WEB_ORIGIN", "app/lib/security.ts", "Servidor; origen confiable para cookie administrativa. Configúralo explícitamente."],
                ["EXPO_PUBLIC_API_URL", "publigana-mobile/src/services/api.ts", "Variable pública opcional; define el host HTTP de la API, no un secreto."],
                ["NODE_ENV", "Next.js / app/lib/security.ts", "Gestionada por el runtime; controla Secure de cookie y fallback local de origen."],
              ],
            },
          },
        ],
      },
      {
        id: "funciones-importantes",
        title: "Funciones centrales",
        blocks: [
          {
            kind: "table",
            table: {
              headers: ["Función", "Responsabilidad"],
              rows: [
                ["getPrisma()", "Valida DATABASE_URL y entrega el cliente PrismaPg compartido."],
                ["verifyToken(token)", "Verifica JWT y devuelve userId/rol validados."],
                ["getAuthenticatedUser(request)", "Lee Bearer o cookie de sesión, valida el token y busca usuario activo."],
                ["requireRole(request, role)", "Compara el rol vigente de base de datos."],
                ["requirePermission(request, permission)", "Aplica permisos declarados en código; actualmente se usa en las rutas de usuarios."],
              ],
            },
          },
        ],
      },
      {
        id: "diagnostico",
        title: "Diagnóstico rápido",
        blocks: [
          {
            kind: "list",
            items: [
              "DATABASE_URL ausente: revisa .env local o secretos del entorno; nunca la imprimas en logs.",
              "JWT_SECRET ausente: la importación de app/lib/jwt.ts falla claramente.",
              "Prisma no puede cargar el config: ejecuta CLI desde publigana-next con DATABASE_URL disponible.",
              "401: revisa Bearer o cookie, firma, expiración, claims y estado activo del usuario.",
              "403: la identidad no tiene el rol o permiso requerido por el handler.",
              "Móvil sin respuesta: comprueba EXPO_PUBLIC_API_URL, accesibilidad del host desde el dispositivo y CORS de la ruta.",
            ],
          },
        ],
      },
    ],
  },
];

export const docsPageGroups = [
  { title: "Primeros pasos", slugs: ["introduccion", "instalacion"] },
  { title: "Aplicación", slugs: ["arquitectura", "frontend", "backend"] },
  { title: "Datos y referencia", slugs: ["base-de-datos", "modulos", "referencia"] },
];

export function getDocsPage(slug: string): DocPage | undefined {
  return docsPages.find((page) => page.slug === slug);
}

export function getDocsHref(page: DocPage): string {
  return page.slug === "introduccion" ? "/docs" : `/docs/${page.slug}`;
}