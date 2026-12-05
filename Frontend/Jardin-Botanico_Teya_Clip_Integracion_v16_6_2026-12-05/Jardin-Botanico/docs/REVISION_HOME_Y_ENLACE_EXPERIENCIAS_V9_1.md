# Revisión v9.1 — Home y Experiencias

## Corrección aplicada
- El botón «Explorar experiencias» ahora hace scroll a `#catalogo-experiencias` sin navegación de ruta.
- Se enfoca el catálogo para facilitar la navegación con teclado.
- Se respeta `prefers-reduced-motion`.

## Revisión de Home v8.2
Se revisaron cabecera con carrusel a 5 segundos y pausa, sección de orientación por públicos, introducción al jardín, experiencias destacadas, eventos y contacto. La estructura ya cumple con la jerarquía visual e interactividad moderada acordadas, de modo que no se rediseñó Home ni se modificaron sus contenidos. Conviene abordar mejoras menores de accesibilidad y enlaces configurables en una futura auditoría, sin sustituir ahora la versión aprobada.

## Pendientes de validación local
- `npm ci && npm run build`
- Hacer clic en «Explorar experiencias»: debe mantener `/experiencias` y desplazar al catálogo.
- Comprobar la interacción con teclado y movimiento reducido.
