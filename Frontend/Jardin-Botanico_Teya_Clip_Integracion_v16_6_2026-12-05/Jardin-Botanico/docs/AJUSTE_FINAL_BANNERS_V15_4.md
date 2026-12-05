# Teya v15.4 — Refinamiento final de banners públicos

Se parte de la versión v15.3. La actualización es exclusivamente de estilos en `src/styles.css`.

- Marcos de referencia de 470 px en escritorio y 460 px en tabletas para Home, Eventos, Experiencias, Jardín, Visitas escolares y Contacto. Los encabezados internos mantienen crecimiento automático ante texto editable extenso, evitando recortes.
- El botón principal del carrusel del Home se reduce; el enlace secundario permanece discreto.
- Los controles del carrusel se alinean debajo del contenido en la parte inferior izquierda, sin ocultar enlaces ni modificar los 5 segundos de rotación, la pausa, navegación o accesibilidad.
- En pantallas pequeñas se favorece la legibilidad y se admiten alturas variables en páginas internas.
- No se cambian datos, Supabase, banners administrables, plantillas Angular ni rutas.

## Comprobaciones manuales

1. Ejecutar `npm run build`.
2. Revisar los tres banners del Home y la interacción con flechas, indicadores y pausa.
3. Comprobar las cinco páginas internas y textos largos editados en Supabase.
4. Revisar a 1440, 1024, 768, 390 y 320 px de ancho y con zoom de navegador de 125% y 200%.
