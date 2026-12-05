# Teya · Ficha botánica v11.2 · Observación fotográfica

Se conserva la cabecera editorial y se incorpora una sección «Observa la especie» con una fotografía completa en `object-fit: contain`, sin el recorte visual de la cabecera. Al seleccionarla se abre un visor modal con ampliación de 100 a 300 %, controles +/−, desplazamiento dentro de la imagen, botón Cerrar y tecla Escape. La ficha botánica sigue mostrando exclusivamente la fotografía administrada desde Supabase.

La funcionalidad de catálogo, datos botánicos, publicación y panel administrativo permanece intacta. La interfaz es responsive y mantiene controles con foco visible.

**Pruebas pendientes**: ejecutar `npm ci && npm run build`, abrir fichas con imágenes verticales y horizontales, comprobar zoom/scroll/cierre (botones, Escape, fondo), y validar en móvil. No se ejecutó compilación Angular en este entorno al no estar instaladas las dependencias.
