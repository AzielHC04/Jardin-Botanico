# Home v8.1 — Corrección del presupuesto CSS

Se trasladaron los estilos de la sección pública «Una visita para cada interés» desde `home.component.css` a `src/styles.css`, utilizando selectores limitados a `app-home .home-container`.

Esto reduce el tamaño del archivo de estilos del componente sin incrementar el límite `anyComponentStyle` (16 kB) de Angular, y sin cambiar lógica, contenido ni carrusel.

**Validación local pendiente**: ejecutar `npm ci` y `npm run build`.
