# V16.1 — Navegación legal y lectura desde registro

- Las rutas legales utilizan restablecimiento de desplazamiento al comienzo mediante `withInMemoryScrolling`, también al cambiar entre documentos.
- Las cuatro páginas legales disponen de una navegación horizontal cercana al encabezado, con estado activo. Se conserva la navegación del pie.
- El registro abre Términos y Aviso de privacidad en un diálogo nativo (cierre con Escape o botón); los campos introducidos no se reinician ni se abre una pestaña adicional.
- No se cambian los textos legales, el registro de aceptación, las migraciones, los permisos ni los pagos.

## Comprobaciones manuales

1. Desde el footer al final de Home, abrir Términos: debe verse el principio de la página, no el final.
2. Cambiar a Aviso de privacidad, Cookies y Cancelaciones desde la navegación junto al encabezado: debe comenzar arriba.
3. Crear cuenta, rellenar nombre/correo/contraseña sin enviarlo, consultar Términos y Privacidad, cerrar con Escape y comprobar que los valores y el checkbox siguen intactos.
4. En móviles, comprobar que la fila de documentos se pueda desplazar horizontalmente sin deformar el diseño.
5. Ejecutar `npm run build` en el entorno local antes de publicar.
