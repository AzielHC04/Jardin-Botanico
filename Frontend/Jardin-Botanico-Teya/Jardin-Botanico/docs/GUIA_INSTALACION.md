> **Actualización de homologación:** antes de ejecutar la migración, seguir `docs/PASO_SIGUIENTE_SUPABASE.md` y sus consultas SQL de diagnóstico.

# Instalación y pruebas — Jardín Botánico de Teya

## 1. Respaldo y revisión previa

**Antes de tocar Supabase, realiza un respaldo de las tablas y políticas actuales**, especialmente `eventos`, `reservas`, `perfiles_admin`, `contenido_paginas` y los buckets. La migración preserva los registros existentes, pero deliberadamente **reemplaza todas las políticas RLS anteriores de `public.reservas`** por reglas seguras de consulta propia y gestión administrativa. Es un cambio de control de acceso que debes validar primero en un proyecto de prueba.

Esta edición requiere que ya existan: `eventos`, `reservas`, `experiencias`, `perfiles_admin`, `configuracion_sitio` y las funciones `public.puede_gestionar_contenido()` y `public.actualizar_updated_at()`.

## 2. Instalación local

1. Abre una terminal en la carpeta principal `Jardin-Botanico`.
2. Ejecuta `npm install` (necesita Internet); el `package-lock.json` heredado no contiene todavía `qrcode` y `@types/qrcode`, por eso **no uses `npm ci` en la primera instalación**.
3. Cuando termine, ejecuta `npm run build` y resuelve cualquier error de paquetes según el log local.
4. Ejecuta `npm start` y abre `http://localhost:4200`.
5. Conserva `app.routes.server.ts` en `RenderMode.Client`.

## 3. Migraciones Supabase — orden obligatorio

En **Supabase → SQL Editor**, usando primero un entorno de pruebas:

1. Si ya ejecutaste `supabase_contenido_paginas.sql` en la fase de Home administrable, **no hace falta repetirlo**. De lo contrario ejecútalo una vez.
2. Ejecuta completo `supabase/migrations/20261118_02_plataforma_integral.sql`. Está en una sola transacción `BEGIN`/`COMMIT` y no elimina los registros de negocio. Crea o amplía `perfiles_usuario`, `reservas`, `pagos_clip`, `recursos_multimedia`, `fichas_botanicas`, `opiniones` y los RPC correspondientes.
3. **Comprueba errores del editor SQL**; no continúes si el SQL falló. Esta entrega no fue ejecutada contra tu base real, por lo que tipos, constraints, políticas y campos heredados se deben contrastar con tu instancia concreta.
4. Con la exposición automática desactivada, habilita en **Data API** las nuevas tablas que utilizan Angular: `contenido_paginas`, `perfiles_usuario`, `reservas`, `recursos_multimedia`, `fichas_botanicas` y `opiniones`. `pagos_clip` se utiliza desde Edge Functions y opcionalmente para consultas privadas mediante RLS.
5. Comprueba acceso a las funciones RPC públicas: `registrar_reserva_segura`, `cupo_disponible`, `consultar_ticket`, y para administradores `validar_acceso_qr`. `confirmar_pago_clip` es **exclusiva del servicio**; no debes concederle acceso público. No expongas como API las funciones auxiliares `actualizar_updated_at` o `puede_gestionar_contenido`.
6. Conserva el bucket público `contenido-publico` y revisa las políticas de subida sólo para administradores, también para las imágenes de fichas en `contenido-paginas/flora/fichas`.

La migración cambia el comportamiento de reservas: **la inserción directa `INSERT reservas` desde el navegador queda revocada** y todas las nuevas solicitudes se generan a través de `registrar_reserva_segura`, que serializa la reserva por evento para impedir el sobrecupo.

## 4. Configurar usuarios y correo

En Supabase → Authentication:

- Configura `Site URL` con la dirección local/de producción que corresponda, y autoriza redirects como `http://localhost:4200/mi-cuenta` y `http://localhost:4200/cuenta` y equivalentes HTTPS de producción.
- Ajusta la confirmación de correo, recuperación de contraseña y el proveedor SMTP según el servicio institucional; sin SMTP propio puede haber límites de envío.
- `perfiles_usuario` se crea automáticamente al registrar una cuenta, sin habilitarle ningún permiso administrativo. Las cuentas administrativas siguen controladas por `perfiles_admin`.
- Si necesitas correos transaccionales de reserva y tickets, **no están incluidos**: requieren proveedor de correo y su integración de servidor.

## 5. Qué probar antes de habilitar nada externo

En un proyecto de prueba con datos reales no sensibles:

1. **Admin:** iniciar sesión, editar Home, banners y los encabezados de Eventos, Experiencias, Jardín y Contacto; guardar y recargar.
2. **Visitante:** crear cuenta, verificar correo, entrar, editar perfil, salir y recuperar contraseña.
3. **Reserva gratuita:** crear un evento futuro con `requiere_pago=false` y cupo pequeño. Registrar una reserva, recibir folio/enlace privado, confirmar desde Admin y visualizar ticket QR.
4. **Sobreventa:** dos visitantes intentan ocupar simultáneamente el último lugar; la BD debe aceptar sólo hasta el cupo.
5. **Validación QR:** utilizar una vez desde `/admin/validar-qr`. El segundo intento debe fallar; probar también una reserva sin confirmar.
6. **Privacidad:** un visitante no debe poder ver `reservas` de otro, alterar pagos, confirmar una reserva ni acceder a ninguna ruta administrativa.
7. **Botánica:** publicar una ficha desde `/admin/fichas`, abrir `/flora/:slug` y generar/descargar el QR. Repetir con una ficha desactivada.
8. **Multimedia:** subir un enlace HTTPS de YouTube/Vimeo desde `/admin/multimedia`, comprobar su enlace en el evento/experiencia y retirar el video.
9. **Opiniones:** enviar una opinión autenticada, comprobar que no sea pública hasta aprobación en `/admin/opiniones`.
10. **Idioma:** el sitio funciona únicamente en español; comprobar que editores y páginas públicas muestran el contenido español sin selectores de idioma.
11. **Responsive:** recorrer escritorio y móvil, barra de navegación, dashboard, formularios y visor de QR.

**Importante:** las reservas antiguas conservan el folio generado por la migración, pero no adquieren automáticamente un `token_consulta` ni un QR nuevo. Su migración/entrega debe tratarse separadamente.

## 6. Clip — mantener desactivado hasta homologación

Implementación de base: `supabase/functions/clip-crear-checkout` y `clip-webhook`, tabla `pagos_clip` y RPC `confirmar_pago_clip` (servicio solamente).

Antes de habilitar:

- Contratar/habilitar la cuenta Clip y obtener credenciales oficiales del comercio.
- Confirmar las exigencias actuales de la API, mecanismo de autorización, URL de checkout, estados y firma/verificación de webhook con Clip.
- Configurar secretos en Supabase Edge Functions: `CLIP_AUTH_TOKEN`, `CLIP_HABILITADO=true`, `SITE_ORIGIN=https://tu-dominio`, `PUBLIC_SITE_URL=https://tu-dominio`; el backend de Supabase debe disponer de su clave privada de servidor. **No coloques estas claves en `src/environments`.**
- Desplegar `clip-crear-checkout` y `clip-webhook`. La función de checkout recibe un **token de consulta aleatorio**, NO un importe suministrado por el navegador; toma el monto desde PostgreSQL. La función webhook consulta a Clip el estado antes de confirmar.
- En Angular establecer `clipHabilitado: true` solamente después de la homologación en sandbox y producción, y hacer pruebas de pago aprobado/rechazado, evento expirado, duplicados, reintentos, conciliación y posibles devoluciones.

Documentación del proveedor: https://developer.clip.mx/reference/introduccion-a-clip-checkout y https://developer.clip.mx/reference/webhookshxo

Con Clip desactivado, los eventos que exigen pago **no ofrecen el botón de compra**; las reservas gratuitas continúan disponibles.

## 7. Perplexity — mantener desactivado hasta homologación

La función `teya-asistente` contiene un adaptador de servidor con autenticación de usuario y contexto limitado a información institucional y eventos activos. Requiere `PERPLEXITY_API_KEY`, `PERPLEXITY_API_URL`, `PERPLEXITY_MODEL`, `SITE_ORIGIN` y `ASISTENTE_HABILITADO=true`. Configura secretos en Supabase, nunca en Angular.

El adaptador actual espera una respuesta compatible con **chat completions**. Perplexity dispone también de **Agent API** con otro contrato: antes de encenderla, selecciona el endpoint/modelo contratado y adapta/valida la petición y el parseo si usas Agent API. Después ajusta `asistenteHabilitado: true` en `environment.ts`, configura costos, límites por usuario, moderación y política de privacidad. Actualmente **no tiene rate limiting persistente**, por lo que no debe exponerse al público sin endurecimiento.

Documentación oficial: https://docs.perplexity.ai/docs/agent-api/migrate-from-sonar

## 8. Publicación y seguridad

Sigue [SEGURIDAD_Y_PRODUCCION.md](SEGURIDAD_Y_PRODUCCION.md). Esta entrega no es una certificación de seguridad ni de funcionamiento en producción.
