# Teya · Remodelación Home pública · v7

Base: proyecto administrativo v6.1 aprobado.

## Alcance
- Home con un estilo editorial y contraste reforzado para visitantes de diferentes edades.
- Orientación mediante rutas existentes: visitas escolares, flora, experiencias y contacto.
- Navegación manual de banners: el visitante selecciona cuándo cambia la fotografía. No hay reproducción automática.
- Tarjetas con microinteracciones discretas y soporte para `prefers-reduced-motion`.
- Respeto de contenidos de Home administrables y de las consultas originales a Supabase.

## Sin cambios
- Panel administrativo, autenticación, pagos, reservas, Supabase, permisos, rutas o servicios.
- No se han supuesto horarios, precios, certificaciones ni instalaciones que no estén confirmados.

## Revisión local recomendada
- `npm ci` y `npm run build`
- Home con 0, 1 y varios banners activos.
- Responsive 375, 768 y 1440 px; controles con teclado y sin ratón.
- Contenido administrable desde el panel: cambios en banners, secciones, eventos y experiencias.
- Comprobar carga de imágenes de respaldo en un despliegue real.

No se certifica compilación ni pruebas de navegador en este entorno si no están las dependencias disponibles.
