# Teya Home pública v8.2 · Interacciones equilibradas

- Carrusel: intervalo de rotación automática reducido de 9 a 5 segundos. Se mantienen pausa, controles, suspensión por interacción y `prefers-reduced-motion`.
- Descubre el jardín, Experiencias, Próximos eventos y Visítanos: revelado de entrada único por `IntersectionObserver`, sin ciclos repetidos.
- Experiencias e imágenes: efectos hover muy leves; los enlaces conservan sus rutas.
- Eventos: relieve sutil al apuntar sobre tarjetas y aviso vacío reforzado.
- Visítanos: profundidad tonal sin animaciones continuas.
- CSS nuevo en `src/styles.css`, delimitado a `app-home`, para evitar superar el presupuesto de estilos del componente.
- No se alteraron servicios, contenido administrable, permisos o rutas.

## Validaciones locales pendientes

Ejecutar `npm ci && npm run build`, revisar Home en escritorio y móvil, navegación con teclado, pausado de carrusel y configuración de movimiento reducido.
