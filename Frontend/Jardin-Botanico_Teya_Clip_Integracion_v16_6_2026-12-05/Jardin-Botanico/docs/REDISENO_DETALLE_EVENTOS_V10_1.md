# Teya — Detalle público de Eventos v10.1

Base: Eventos públicos v10 (incluye correcciones previas de Home, Experiencias y administración).

## Cambios de presentación
- Cabecera de detalle reducida y alineada con el estilo editorial de la ficha individual de Experiencias.
- Tarjetas de información y panel de reserva con el mismo vocabulario visual (Playfair Display / Nunito Sans, verde, marfil, dorado).
- Galería fotográfica colocada dentro del componente de detalle de evento, debajo del formulario de reserva y antes de los recursos audiovisuales y el cierre de página.
- La galería ya no se instancia globalmente después del footer.
- Cierre de página con enlace de regreso al catálogo de Eventos.
- Etiquetas accesibles para controles de galería y soporte de movimiento reducido.

## Comportamiento conservado
- Gestión de reservas mediante los métodos y servicios existentes.
- Reglas de pago, Clip, cupos, confirmación, estados y comprobantes.
- Lectura de imágenes desde EventoGaleriaService y visor de fotografías.
- Consulta de videos mediante el componente original VideosExternosComponent.

## Validación local pendiente
1. `npm ci`
2. `npm run build`
3. Abrir un evento con imágenes y comprobar que galería y videos preceden al footer.
4. Probar un evento sin fotografías y otro sin cupo disponible.
5. Probar formulario, mensaje de confirmación y el flujo de pago correspondiente en un entorno de pruebas.
6. Probar galería en escritorio/móvil, flechas y tecla Escape.

No se ejecutaron acciones sobre Supabase ni se modificaron datos, autenticación o restricciones de reserva.
