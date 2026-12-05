# Teya · Remodelación de Jardín público (v11)

Base: v10.3 aprobada, con visores fotográficos de Eventos y Experiencias unificados.

## Cambios
- Nuevo hero fotográfico de altura moderada, con acceso al apartado de colecciones mediante desplazamiento interno accesible.
- Introducción editorial con fotografía, tipografía Teya y acceso a Experiencias.
- Tres pilares en tarjetas legibles, sin animaciones continuas.
- Cuadrícula de colecciones activas leídas de Supabase, con contador, carga, vacío y reintento de error.
- Vista previa de hasta cuatro fichas botánicas y enlace al catálogo completo `/flora`; los enlaces individuales mantienen `/flora/:slug`.
- Conservación y cierre institucional renovados.
- Soporte responsive, foco visible y `prefers-reduced-motion`.

## Elementos preservados
- Textos configurables con `PaginaTextosService` (hero, introduccion, colecciones, qr, conservacion y cta).
- `JardinService.obtenerColeccionesActivas()` y `FichasBotanicasService.listar()`.
- Supabase, permisos, edición y datos originales sin cambios.

## Verificación pendiente
- `npm ci` seguido de `npm run build` en un entorno con dependencias.
- Comprobar imágenes reales, carga de colecciones, fichas `/flora/:slug`, y diseño en 320, 390, 768 y 1440 px.

El CSS de Jardín ocupa 9.6 KB aproximadamente, por debajo de 16 KB; la compilación Angular no se ejecutó aquí al faltar `node_modules`.
