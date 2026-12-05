# Remodelación catálogo y ficha botánica (v11.1)

Base: Jardín público v11.

- Catálogo `/flora`: cabecera fotográfica, filtros de búsqueda y familia real, contador, tarjetas responsivas, estados de carga/error/vacío, acceso a fichas.
- Ficha `/flora/:slug`: portada, identificación científica, descripción, cuidados si existen, navegación al catálogo y jardín.
- Se eliminó la dependencia visual de `portal-cliente.css` exclusivamente en estos dos componentes.
- Sin cambios al servicio de Supabase, modelo de datos, rutas ni publicación administrativa.
- No se inventan datos de especies; la fotografía de portada procede de la ficha y la del catálogo utiliza un recurso local del jardín.

Pendiente de verificar en el entorno de desarrollo: `npm ci`, `npm run build`, datos reales, rutas, lectura móvil y especies sin imagen.
