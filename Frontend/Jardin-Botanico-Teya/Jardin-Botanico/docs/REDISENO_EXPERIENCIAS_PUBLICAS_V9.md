# TEYA · Experiencias públicas v9

Base: Home pública v8.2 aprobada.

## Alcance
- Se rediseñó el listado público `/experiencias`.
- Cabecera editorial con imagen real del primer elemento del catálogo (o imagen existente de respaldo), en una altura moderada.
- Buscador por nombre, descripción, subtítulo, categoría y etiqueta.
- Filtros automáticos según las categorías reales disponibles; sin imponer categorías nuevas.
- Tarjetas fotográficas coherentes con Home v8.2, con enlaces a la ruta de detalle existente.
- Estados de carga, error, sin experiencias y sin coincidencias.
- Cierre institucional con acceso a Contacto.
- Soporte responsive, foco visible y preferencia de movimiento reducido.

## Sin cambios
- No se modifican Supabase, servicios, consultas, autenticación ni tablas.
- Las rutas `/experiencia/:id` y los enlaces existentes se mantienen.
- El editor administrativo de Experiencias y su galería permanecen intactos.
- El detalle individual se conserva funcionalmente sin cambios en esta iteración.

## Validación local requerida
`npm ci` y `npm run build`; posteriormente probar `/experiencias` con catálogo poblado y vacío, filtros, navegación a detalle y teclado en pantallas móviles y escritorio.
