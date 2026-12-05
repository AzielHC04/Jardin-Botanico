# Jardín Botánico de Teya — Clip Checkout Redireccionado v16.6

## Alcance y estado

Esta entrega **implementa la integración de servidor y cliente**. **NO activa cobros reales por defecto** y no incluye ninguna clave secreta. Para empezar a cobrar deben configurarse y desplegarse las funciones, probarse con las credenciales de prueba de Clip y obtener autorización de la empresa. La empresa es responsable de aprobar la documentación legal y comercial de cobros y reembolsos.

Se preservan las reglas existentes de cupos, reserva autenticada, pagos, confirmación y QR. El cliente nunca envía el monto al checkout: la función obtiene el monto desde `public.reservas`. La confirmación final utiliza `public.confirmar_pago_clip`, función transaccional existente para el rol `service_role`.

## 1. Requisitos

- Cuenta Clip con identidad verificada y credenciales aptas para **Checkout Redireccionado v2** (clave API y clave secreta, de preferencia en ambiente de pruebas inicialmente).
- URL HTTPS pública del sitio. Si usas `localhost`, Clip no podrá regresar a una URL accesible para terceros; usa una implementación de pruebas accesible y segura.
- Proyecto Supabase con migraciones existentes instaladas, en especial `20261118_02_plataforma_integral.sql` y `20261205023000_reservas_solo_autenticadas.sql`.
- Eventos con `requiere_pago = true`, precio válido y plazo de pago válido. Primero prueba con un evento de prueba y cupo reducido.
- Aprobación institucional de políticas comerciales y autorización para procesar pagos reales.

## 2. Configuración de Supabase Edge Functions

Funciones incluidas:

- `clip-crear-checkout`: requiere Bearer de Supabase Auth, comprueba que la reserva pertenezca al usuario, crea y persiste el enlace.
- `clip-webhook`: endpoint público, recibe la notificación de Clip y **consulta directamente el estado en Clip** antes de confirmar.
- `clip-consultar-pago`: requiere Bearer de Supabase Auth y propiedad de reserva, vuelve a verificar con Clip cuando el comprador regresa o consulta desde su comprobante.

Despliega las tres funciones con Supabase CLI según el entorno configurado. Por ejemplo, después de vincular el proyecto:

```bash
supabase functions deploy clip-crear-checkout
supabase functions deploy clip-webhook
supabase functions deploy clip-consultar-pago
```

Configura **sólo en secretos de Supabase Edge Functions**, sin pegarlos en Angular, repositorio, capturas o soporte:

```bash
supabase secrets set CLIP_API_KEY='VALOR_PRIVADO' CLIP_API_SECRET='VALOR_PRIVADO'
supabase secrets set SITE_ORIGIN='https://tu-dominio-autorizado.mx' PUBLIC_SITE_URL='https://tu-dominio-autorizado.mx'
```

El servidor mantiene `CLIP_HABILITADO` distinto de `true` mientras se prueban las políticas, las credenciales, los importes y la disponibilidad. Cuando todo esté validado, configura `CLIP_HABILITADO=true` y redespliega si corresponde:

```bash
supabase secrets set CLIP_HABILITADO='true'
```

`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` son secretos del entorno Edge; asegúrate de que estén disponibles en el proyecto. Nunca lleves la service role key al navegador.

**OJO**: `CLIP_AUTH_TOKEN` ya no es requerido por esta integración; en su lugar se construye la autenticación Basic en el servidor desde `CLIP_API_KEY` + `CLIP_API_SECRET`.

## 3. Habilitar los controles en Angular

En `src/environments/environment.ts`, `clipHabilitado` continúa en `false` intencionalmente: impide crear reservas de pago si aún no está configurado el backend.

Cuando el backend de pruebas haya pasado todas las validaciones, cambia a:

```ts
clipHabilitado: true
```

Vuelve a compilar y desplegar el frontend. **Ambas puertas deben estar abiertas**: frontend `clipHabilitado=true` y secreto Edge `CLIP_HABILITADO=true`.

No hace falta ejecutar nuevas migraciones SQL específicamente para Clip si ya aplicaste la plataforma integral. El `pagos_clip` y `confirmar_pago_clip` ya existen. Para verificar:

```sql
select to_regclass('public.pagos_clip') as tabla;
select to_regprocedure('public.confirmar_pago_clip(text,numeric,text)') as confirmar;
```

## 4. Flujo de pago

1. Visitante autenticado registra una reserva de evento de pago desde Teya.
2. La reserva queda pendiente y entrega folio y enlace privado de comprobante; no emite QR.
3. En comprobante, el botón **Pagar con Clip** llama a `clip-crear-checkout` con la referencia privada. El servidor verifica usuario dueño, importe desde DB y vencimiento.
4. El usuario entra al checkout HTTPS hospedado por Clip. Teya no recibe números de tarjeta.
5. Clip redirige a `/pago/resultado?folio=TEYA-…`; la página consulta a `clip-consultar-pago` mediante su sesión Supabase.
6. Clip envía webhook a `clip-webhook`; tanto el webhook como el endpoint de consulta validan con `GET /v2/checkout/{id}` y verifican monto, moneda e identificador. Sólo `CHECKOUT_COMPLETED` acompañado de `receipt_no` llama `confirmar_pago_clip`.
7. La función SQL confirma atómicamente la reserva si sigue vigente; el trigger de reserva genera QR cuando corresponde. La consulta o comprobante de Teya muestran el resultado.

**No** se confirma una entrada por la redirección o por el contenido del webhook. Una reserva vencida cuyo pago se confirme puede requerir revisión y devolución según las políticas empresariales; no se emite QR automáticamente.

## 5. Pruebas obligatorias antes de cobros reales

- Registro y sesión de dos cuentas distintas: la cuenta B no puede solicitar checkout ni consultar el estado de la cuenta A.
- Evento sin pago: puede reservar sin utilizar Clip.
- Evento de pago: muestra importe correcto en Clip y moneda MXN.
- Compra aprobada con credenciales de prueba: estado `pagado`, reserva confirmada, QR disponible y validación de un solo uso.
- Pago no completado/rechazado: no se genera QR.
- Webhook duplicado y consulta repetida: operación idempotente, no se duplican reservas/entradas.
- Vencimiento de la reserva, precio alterado desde el navegador, evento cancelado y falta de cupo: no debe producir acceso.
- Probar callback al sitio real HTTPS y verificar que puede consultarse desde `/mi-cuenta`.
- Comprobar RLS, permisos de service_role, restricciones y avisos de privacidad aprobados.

## 6. Pendientes de responsabilidad empresarial

- Cuenta y credenciales Clip reales autorizadas, aprobación KYC y condiciones de servicio.
- Dominio HTTPS y configuración de origen, correo SMTP empresarial.
- Términos y condiciones, privacidad y política de cancelaciones/reembolsos aprobados.
- Definir quién supervisa pagos posteriores al vencimiento, contracargos y reembolsos.
- Realizar transacción de importe controlado y verificar que el dinero y estado coincidan; no hacer cobros involuntarios.

Referencia oficial: https://developer.clip.mx/guides/checkout-redireccionado
