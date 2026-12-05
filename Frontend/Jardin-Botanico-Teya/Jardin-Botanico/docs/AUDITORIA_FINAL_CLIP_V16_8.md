# Teya — Auditoría final de Clip y reservas (v16.8, 2026-12-05)

## Alcance y evidencia
Inspección estática de las Edge Functions `clip-crear-checkout`, `clip-consultar-pago`, `clip-webhook`, el servicio Angular `IntegracionesService`, las migraciones `20261118_02_plataforma_integral.sql` y `20261205023000_reservas_solo_autenticadas.sql`. Se contrastó el formato del webhook y los estados con la documentación pública de Clip. No se accedió al proyecto Supabase del usuario, no se probaron credenciales y no se realizó ninguna transacción real.

## Corregido en v16.8
1. **Webhook de Clip**: en la notificación detallada `id` es el identificador de la notificación y `payment_request_id` corresponde a la solicitud de cobro. Ahora se prioriza `payment_request_id`, conservando compatibilidad con el webhook compacto que coloca el identificador del cobro en `id`. La función mantiene su verificación remota por API antes de confirmar.
2. **URL del checkout**: el cliente y el servidor verifican HTTPS y hostname de Clip; el cliente acepta tanto `payclip.com` como sus subdominios, de acuerdo con el filtro del servidor. Rechaza credenciales dentro de la URL.

## Verificaciones de seguridad en código (no equivalen a pruebas operativas)
- `clip-crear-checkout`: requiere token Bearer válido, comprueba propietario de la reserva y toma monto/moneda desde Supabase; exige `CLIP_HABILITADO=true`.
- `clip-consultar-pago`: requiere token Bearer válido, valida propietario, compara identificador, importe, moneda y estado consultados directamente a Clip.
- `clip-webhook`: requiere consulta a la API de Clip; no confirma basándose solamente en el cuerpo recibido. Para recibir webhooks externos es necesario desplegarlo con `verify_jwt=false`, pero sus resultados deben seguir verificándose contra Clip.
- `confirmar_pago_clip`: restringida a `service_role`, usa bloqueos `FOR UPDATE`, compara monto/moneda y evita confirmar una reserva cancelada o vencida.
- La función SQL de registro de reservas sólo permite `authenticated` según la migración v16.3. La prueba real de roles sigue pendiente.
- El QR se emite al confirmar una reserva y se valida con una operación de un solo uso; esa validación debe probarse con dos intentos.

## Riesgos pendientes ANTES de habilitar pagos comerciales
**ALTO — Reserva expira a los 20 minutos y Clip puede mantener enlaces activos hasta 72 horas.** Un comprador puede pagar después del vencimiento. El SQL actual registra el pago pero no confirma el acceso; exige resolución administrativa y, en su caso, devolución. Es imprescindible acordar una estrategia de expiración/cancelación de links, conciliación y reembolsos ANTES de activar producción. No se cambia arbitrariamente el plazo porque impacta el cupo de los eventos.

**ALTO — Credenciales Live.** No habilitar cobros ni usar tarjetas reales sin autorización expresa de la empresa. Vercel Hobby sólo se usa como demostración académica, no para operación comercial.

**ALTO — Falta validación extremo a extremo.** Ni el deploy exitoso ni la revisión de código demuestran que Clip acepte la cuenta, envíe callbacks, que la confirmación SQL termine correctamente, o que el QR funcione.

**MEDIO — Notificaciones tempranas y reintentos.** Si la notificación llega antes de que se inserte el checkout en `pagos_clip`, el webhook devuelve 200 sin confirmarlo. El usuario puede activar consulta autenticada después del regreso; para producción se recomienda también conciliación programada de pagos pendientes.

**MEDIO — El token privado de consulta es equivalente a acceso al comprobante.** Nunca difundirlo en analítica, capturas públicas, logs o enlaces compartidos; la longitud elevada dificulta adivinarlo, pero un tercero con el enlace puede verlo.

**MEDIO — Entrega de correos de Supabase.** SMTP y dominio empresarial pendientes. Plan de Supabase de pago no garantiza ampliar envío del servidor de correo por defecto.

**MEDIO — Textos legales.** Los documentos incorporados son borradores no aprobados por la empresa. Se requiere revisión legal y de política comercial antes de cobrar.

## Instrucciones de despliegue después de reemplazar con v16.8
En la carpeta de proyecto actualizada, que contiene `angular.json` y `supabase/functions`:

```powershell
npm run build
npx vercel --prod
npx supabase functions deploy clip-crear-checkout
npx supabase functions deploy clip-webhook
```

`clip-consultar-pago` no se modificó y no necesita redeploy en esta revisión. Configurar `CLIP_HABILITADO=false` en Supabase y `clipHabilitado: false` en `src/environments/environment.ts` hasta concluir verificación y aprobación. **No se requieren migraciones SQL nuevas.**

## Comprobaciones seguras sin realizar cargos
1. Revisar estado Ready en Vercel y HTTP 200 de Home y rutas internas recargadas.
2. Login usuario; crear reserva de prueba SIN pago y verificar que aparece en Mi cuenta; comprobar imposibilidad de crear reservas como `anon`.
3. Confirmar que una reserva pagada pendiente no emita QR y que cualquier código no confirmado sea rechazado.
4. Confirmar que la API de `clip-crear-checkout` responde con bloqueo de configuración mientras `CLIP_HABILITADO=false`. **Nunca habilitarla sólo para hacer esta prueba.**
5. Revisar permisos y RLS de `pagos_clip` y `reservas`, restricciones de RPC y la opción JWT de las funciones.
6. Preparar procedimiento empresarial de conciliación de pagos, retrasos de webhook, devoluciones, y cobros posterior a vencimiento.
7. Una prueba de transacción real sólo con aprobación de la empresa y plan de reembolso documentado.

## Consultas de diagnóstico (solo lectura)
```sql
SELECT to_regclass('public.pagos_clip') AS pagos_clip,
       to_regclass('public.reservas') AS reservas;

SELECT proname, proacl FROM pg_proc WHERE oid =
 'public.confirmar_pago_clip(text,numeric,text)'::regprocedure;

SELECT grantee, privilege_type
FROM information_schema.role_routine_grants
WHERE specific_schema='public'
  AND routine_name='confirmar_pago_clip';

SELECT estado, estado_pago, count(*)
FROM public.reservas GROUP BY estado, estado_pago ORDER BY estado, estado_pago;

SELECT estado, count(*) FROM public.pagos_clip GROUP BY estado ORDER BY estado;
```

No compartir el resultado de consultas que puedan contener correos, tokens, identificadores privados, secretos o datos bancarios.

## Documentación Clip utilizada
- https://developer.clip.mx/guides/checkout-redireccionado
- https://developer.clip.mx/reference/checkout-webhook
- https://developer.clip.mx/reference/introduccion-a-clip-checkout
