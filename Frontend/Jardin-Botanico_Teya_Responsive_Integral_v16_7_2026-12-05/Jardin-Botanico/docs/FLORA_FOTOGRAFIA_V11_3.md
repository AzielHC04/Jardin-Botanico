# Teya v11.3 · Fotografía única en la ficha botánica

La ficha botánica dispone actualmente de una única imagen por especie.

## Cambios
- El encabezado muestra la identificación botánica sobre un fondo verde institucional, sin duplicar la fotografía.
- «Observa la especie» presenta la imagen completa con `object-fit: contain`.
- Se eliminó el botón adicional «Ampliar fotografía»: la imagen es el único control para abrir el visor.
- El visor ajusta la imagen al espacio disponible sin requerir cambiar el zoom del navegador ni utilizar controles de zoom.
- Se mantienen el cierre con Escape, el botón de cierre y el retorno del foco al disparador.
- No se alteraron servicios, Supabase ni el formulario administrativo de carga de fotografías.

## Validación recomendada
- `npm ci` y `npm run build`.
- Probar fotografías verticales y horizontales, con tamaños de pantalla diferentes.
- Abrir y cerrar el visor mediante mouse, teclado y en móvil.
