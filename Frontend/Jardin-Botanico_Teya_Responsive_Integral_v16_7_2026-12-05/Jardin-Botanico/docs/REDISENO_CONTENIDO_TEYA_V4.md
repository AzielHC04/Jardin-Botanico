# Rediseño Teya v4 · Contenido

## Alcance
- Contenido general: normalización de hero, paneles y acceso a editor público.
- Editar inicio: rediseño visual de encabezado, tarjetas y controles sin cambiar formulario reactivo.
- Jardín: integración al patrón Teya de encabezado, editor, métricas y tarjetas de colecciones.
- Fichas botánicas: CSS propio (antes heredado de portal-cliente.css), formulario y listado con tarjetas; se conservan QR, carga de imagen y acciones CRUD.
- Multimedia: CSS propio (antes heredado de portal-cliente.css), formulario de publicación y lista de videos; se conservan validaciones de URL y acciones CRUD.
- Eliminados los enlaces de retorno «← Panel administrativo» de los encabezados administrativos, sin eliminar rutas ni opciones del menú lateral.

## Funciones sin cambios
Servicios de datos, autenticación, RLS, campos, nombres de bindings, validaciones y contratos Supabase.

## Pruebas sugeridas
`npm ci && npm run build`; revisar páginas a 390, 768 y 1440px, carga/edición/guardado de banners, edición del Home, colecciones, fichas y QR, videos HTTPS admitidos y estados vacíos/error.
