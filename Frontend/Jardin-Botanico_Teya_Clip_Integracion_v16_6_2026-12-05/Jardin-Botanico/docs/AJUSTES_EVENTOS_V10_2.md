# Eventos v10.2 — Ajustes de presentación

- Corregido el botón «Ver más eventos» del bloque verde: ya no hereda el ancho total de los botones del resumen de reserva, por lo que no comprime el título.
- Visor fotográfico de Eventos armonizado con el de Experiencias: contador en la esquina superior izquierda, cierre visible arriba a la derecha, flechas laterales y fotografía contenida sin recortar.
- Mantenidas las funciones existentes de navegación de galería (Escape, flechas de teclado y controles), reserva, pagos y servicios de datos.
- CSS de detalle de Eventos y galería por debajo del presupuesto de 16 kB por componente.

## Validación local pendiente

`npm ci && npm run build`

Pruebas manuales: evento con fotografías en escritorio y móvil; abrir/cerrar fotografía, recorrer con flechas y Escape; comprobar bloque «Ver más eventos» a 320, 768 y 1440 px; iniciar una reserva sin completarla.
