# Jardín Botánico de Teya — plataforma integral

Proyecto Angular 19 + Supabase. Edición consolidada del sitio público y su panel de administración, ampliada con cuentas de visitantes, reservas con folio y control de cupo, tickets/QR, fichas botánicas, multimedia externa, opiniones moderadas y bases de Clip y Perplexity.

**No es un sistema de cobros en producción.** Clip y Perplexity permanecen desactivados hasta configurar credenciales, homologar API y ejecutar pruebas reales. La versión también requiere aplicar las migraciones de Supabase antes de utilizar los módulos nuevos.

## Inicio rápido

1. Extrae el ZIP y abre una terminal dentro de `Jardin-Botanico`.
2. Ejecuta `npm install` con conexión a Internet (en lugar de `npm ci`: el lockfile heredado todavía no contiene las dependencias de QR; `npm install` lo actualiza).
3. Ejecuta `npm start` y abre `http://localhost:4200`.
4. Antes de probar reservas, cuentas o galerías nuevas, sigue la configuración de Supabase de [docs/GUIA_INSTALACION.md](docs/GUIA_INSTALACION.md).

El frontend conserva la URL y la **clave publicable** de Supabase que ya utilizaba el proyecto. Comprueba que correspondan al entorno correcto. **Nunca incluyas service_role, claves Clip ni claves Perplexity en Angular.**

## Comprobaciones técnicas realizadas

- `tsc --noEmit -p tsconfig.app.json`: correcto.
- Compilación de TypeScript y plantillas con `ngc`: correcta.
- SQL revisado estáticamente para coherencia de funciones, políticas y transaccionalidad; **no ejecutado contra una instancia PostgreSQL/Supabase real**.
- No se ejecutó `ng build` en este entorno: hay binarios de `esbuild` para Windows en los `node_modules` originales, no Linux, y no existe acceso al registro npm para reinstalar las dependencias. Debe validarse en el equipo de desarrollo después de `npm install`.

## Documentación

- [Instalación, migraciones, configuración y pruebas](docs/GUIA_INSTALACION.md)
- [Estado de las funciones y límites actuales](docs/ALCANCE_Y_PENDIENTES.md)
- [Revisión de seguridad antes de producción](docs/SEGURIDAD_Y_PRODUCCION.md)

## Estructura

- `src/app`: componentes, rutas, guards, modelos y servicios Angular.
- `src/environments`: configuración pública del frontend, **sin secretos de servidor**.
- `supabase_contenido_paginas.sql`: tabla y contenido inicial del editor de páginas.
- `supabase/migrations/20261118_02_plataforma_integral.sql`: migración aditiva del sistema integral.
- `supabase/functions/`: bases de las funciones Edge de Clip y Perplexity.

El sistema conserva las páginas y servicios existentes. Las rutas administrativas siguen protegidas con `adminGuard` y los datos privados dependen, además, de políticas RLS en PostgreSQL.


## Ajuste de presupuestos de compilación (validación 2)

Después de reducir el bundle con lazy loading, se ajustaron los umbrales de tamaño del build de producción para los estilos de las pantallas más extensas. Consulta [docs/VALIDACION_2_BUILD.md](docs/VALIDACION_2_BUILD.md). No se modificaron componentes ni estilos en esta revisión.

## Módulo Visitas escolares (2026-11-19)

La página `/visitas-escolares` publica la información oficial para instituciones educativas, paquetes y condiciones; los administradores pueden editar los textos y precios desde `/admin/contenido/paginas/visitas-escolares`. Las instituciones descargan el formulario oficial en DOCX. Ejecute `supabase/migrations/20261119_03_visitas_escolares_contenido.sql` para cargar el contenido inicial sin sobrescribir registros existentes. Véase `docs/FASE_VISITAS_ESCOLARES.md` para las pruebas y limitaciones. La recepción digital de formularios firmados se implementará por separado, con almacenamiento privado.

## Mejora de acceso y panel — diciembre de 2026

- Inicio de sesión único en `/cuenta`: detecta el rol con el perfil administrativo activo y dirige automáticamente a `/admin` o `/mi-cuenta`.
- `/admin/login` se conserva únicamente como enlace de redirección a `/cuenta`.
- Dashboard con menú lateral persistente; se mantienen las rutas de todos los módulos, incluidos QR y Visitas escolares.
- Sin selector ES/EN ni edición de traducciones: se utiliza el contenido español. No es necesario borrar datos de Supabase ni ejecutar otra migración SQL.
- Comprobación local de TypeScript y plantillas Angular con `tsc` y `ngc`: correcta. El build de producción debe verificarse en Windows, ya que las dependencias disponibles aquí incluyen `esbuild` para Windows y el entorno de ejecución es Linux.

Véase [Cambios de la reunión](docs/CAMBIOS_REUNION_DICIEMBRE_2026.md).


## Integración Clip v16.6

La integración de pagos con Checkout Redireccionado v2 está preparada pero **deshabilitada por defecto**; no incluye credenciales. Consulta `docs/INTEGRACION_CLIP_V16_6.md` para desplegar las funciones, configurar secretos, comprobar permisos y probar antes de activar cobros reales.
