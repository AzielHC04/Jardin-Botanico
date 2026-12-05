# Teya — Contacto público v14

Base: v13.6.2, última versión aprobada antes de la remodelación de Contacto.

## Alcance
- Remodelación exclusiva de `src/app/pages/contacto/contacto.component.{ts,html,css}`.
- Cabecera fotográfica con imagen existente `assets/jardin.jpg`.
- Datos del jardín, direcciones, horarios, teléfono, WhatsApp y correo procedentes de `ConfiguracionSitio` en Supabase.
- Enlaces de acción (`tel:`, `mailto:`, `wa.me`) únicamente cuando los datos son válidos.
- Mapa incrustado sólo para direcciones HTTPS de Google Maps `/maps/embed`; estado alternativo en lugar de `about:blank`.
- Navegación a visitas escolares con `routerLink`.
- Conserva los textos dinámicos `hero` de `PaginaTextosService` para el apartado `contacto`.
- Estados de carga, error y reintento.
- Sin tablas SQL, dependencias nuevas o cambios en servicios compartidos.

## Pruebas propuestas
1. `npm run build`
2. Revisar `/contacto` en escritorio/móvil, zoom 100 %.
3. Comprobar los enlaces reales de teléfono, WhatsApp, correo y Google Maps.
4. Comprobar mapa embebido configurado desde el panel y estado alternativo si falta.
5. Simular error de lectura de configuración y probar reintento.
6. Comprobar acceso desde Inicio, footer y Experiencias.

La compilación Angular y la conexión Supabase requieren verificación local.
