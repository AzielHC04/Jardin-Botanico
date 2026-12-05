# Teya v16.3 — Reservas con inicio de sesión obligatorio

## Qué cambia
- Catálogos de Eventos y Experiencias siguen públicos.
- `/reserva/:id` exige una sesión Supabase válida: si falta, redirige a `/cuenta?returnUrl=...`.
- Tras iniciar sesión, se vuelve a la reserva seleccionada (sólo rutas UUID internas válidas).
- Si expira la sesión después de cargar el formulario, se redirige a ingresar antes de registrar la solicitud.
- El servicio de reservas valida sesión con `auth.getUser()`.
- **Obligatorio para seguridad real**: ejecutar `supabase/migrations/20261205023000_reservas_solo_autenticadas.sql`, que protege también la RPC de Supabase. Sin esta migración, bloquear sólo Angular NO impide invocaciones directas por API.
- Se conserva la creación de reservas sin pago; las de pago siguen inhabilitadas hasta activar y probar Clip.

## Pruebas mínimas
1. En una ventana privada, visitar un evento y pulsar Reservar: debe ir a Cuenta.
2. Iniciar sesión: debe regresar al mismo evento y poder reservar sin pago.
3. En Supabase, comprobar que `reservas.usuario_id` coincide con la cuenta.
4. Intentar invocar `registrar_reserva_segura` con la clave pública **sin sesión**: debe denegarse; no debe crearse ninguna fila.
5. Cerrar sesión y abrir directamente `/reserva/<uuid>`: debe redirigir a Cuenta.
6. Comprobar que mi-cuenta y administración siguen funcionando, y que no se alteraron pagos/QR.

## Advertencias de entrega
- Ejecutar `npm run build` con dependencias instaladas; el ZIP no incluye node_modules.
- No se modifica la cuota de correos Supabase. El SMTP queda pendiente de la empresa.
- No activar pagos reales hasta verificar completamente Clip y su webhook.
- La migración mantiene la función con SECURITY DEFINER pero exige `auth.uid()` y rol `authenticated`, y deniega EXECUTE a anon/PUBLIC.
