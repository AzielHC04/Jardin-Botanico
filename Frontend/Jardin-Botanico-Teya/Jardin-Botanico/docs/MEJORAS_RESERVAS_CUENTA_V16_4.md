# Teya v16.4 — UX de reservas y cuenta

Base: v16.3. No modifica SQL, esquema, RLS, pagos Clip ni integraciones.

- `/reserva/:id`: lectura pública de evento. La sesión sigue siendo obligatoria al pulsar «Continuar con la reserva» y de nuevo al enviar la solicitud. La RPC de Supabase mantiene su protección de servidor incorporada en v16.3.
- Formulario: precarga los campos vacíos de nombre, teléfono y correo desde `perfiles_usuario` y Supabase Auth. El usuario puede corregirlos. Si el perfil no está disponible, aún se precarga el correo autenticado.
- Validación: después del envío fallido por datos faltantes, mensaje junto al botón con la lista concreta de campos a corregir y foco accesible; se mantienen los mensajes de cada campo.
- `/ticket/:token`: diseño institucional, estados de reserva y pago separados, total, datos de la visita, QR condicionado a su estado previo, enlace privado y opciones de copia/impresión.
- `/mi-cuenta`: diseño con encabezado institucional, perfil con correo sólo lectura, reservas y acciones; elimina texto antiguo que hacía referencia a reservas de invitado como flujo vigente.

## Pruebas locales
1. `npm ci && npm run build`.
2. Anónimo: abrir evento y ruta `/reserva/:id`, consultar información. «Continuar con la reserva» debe dirigir a `/cuenta` y, tras iniciar sesión, regresar al evento.
3. Cuenta existente con nombre/teléfono: verificar precarga y posibilidad de editar. Si no hay teléfono, no inventarlo; seguir exigiendo el campo para solicitar la reserva.
4. Enviar con email inválido, teléfono vacío y cupo fuera de rango: comprobar resumen de errores al lado del botón.
5. Enviar una reserva válida en un evento de prueba sin pago; ver comprobante y verificar estado, total y ausencia de QR si la reserva está pendiente.
6. Comprobar `/mi-cuenta`, guardado de perfil, historial, cierre de sesión y ticket, también en móvil.
7. Probar impresión y no compartir públicamente enlaces privados con tokens.

Compilación Angular y pruebas contra Supabase pendientes de realizar en el entorno local del proyecto. No se habilitaron pagos con Clip.
