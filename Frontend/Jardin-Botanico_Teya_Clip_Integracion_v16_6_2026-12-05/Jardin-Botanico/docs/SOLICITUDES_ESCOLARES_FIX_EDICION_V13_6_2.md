# Solicitudes escolares · v13.6.2

## Cambio
El selector de estado y las notas internas ahora editan un borrador local. La etiqueta de estado, los filtros y el contador se basan exclusivamente en el valor confirmado por Supabase.

- Cambiar el selector no mueve la tarjeta a otra pestaña.
- **Guardar cambios** se activa cuando existen modificaciones pendientes.
- La tarjeta cambia de filtro únicamente tras confirmarse el guardado.
- Si falla el guardado, los cambios quedan editables y se muestra un error.
- Actualizar vuelve a cargar los valores persistidos desde Supabase y descarta borradores locales.

No se necesitan migraciones nuevas.
