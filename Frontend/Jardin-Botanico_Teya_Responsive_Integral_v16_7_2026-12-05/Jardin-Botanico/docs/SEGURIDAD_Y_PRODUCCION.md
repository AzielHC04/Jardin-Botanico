# Seguridad y salida a producción

## Controles incluidos

- El token privado del ticket se genera con bytes criptográficamente aleatorios desde PostgreSQL.
- La confirmación de pagos se restringe a una función de servicio y no depende del resultado mostrado en Angular.
- El aforo se valida en PostgreSQL bloqueando el evento durante la transacción.
- El QR se marca como utilizado mediante una actualización atómica y sólo después de verificar perfil administrativo.
- La migración reemplaza las RLS de `public.reservas` por lectura de propietario/administrador y actualización únicamente administrativa; elimina el `INSERT` de reserva directo desde API.
- El frontend utiliza solamente una clave **publicable** de Supabase.

## Verificaciones exigidas en infraestructura real

- Confirmar que ningún usuario anónimo pueda hacer `SELECT` sobre `reservas` ni `perfiles_usuario` o `pagos_clip` privados. Revisar expresamente **todas las políticas heredadas** de tablas antiguas, no sólo las nuevas.
- Probar que un usuario autenticado sólo vea sus propias reservas, no pueda modificar `estado_pago` ni generar QR sin confirmación.
- Verificar que `puede_gestionar_contenido()` y `es_admin()` no concedan privilegios impropios a cuentas públicas.
- Probar que `confirmar_pago_clip` no sea ejecutable desde `anon` ni `authenticated`.
- Agregar **rate limiting por IP y usuario y CAPTCHA/antibot** antes de admitir reservas públicas de alto tráfico. La barrera por correo/evento de la migración es sólo una protección básica.
- Endurecer y probar los webhooks de pago con los controles de Clip vigentes, incluyendo autenticación de webhook si está disponible, reintentos, expiración, conciliación, reembolsos y alertas.
- Mantener Clip y Perplexity deshabilitados hasta terminar pruebas reales de contrato y seguridad. Definir presupuesto y límites para IA.
- Limitar tamaño, tipo real, origen y políticas de acceso de archivos e imágenes; escanear contenido de ser necesario.
- Definir retención/eliminación de datos personales, aviso de privacidad, consentimientos pertinentes y política de respaldos.
- Asegurar sitio y funciones HTTPS con dominio estable, cabeceras apropiadas y monitoreo de errores.
- Considerar que el **enlace privado de ticket es una credencial**: no debe publicarse ni enviarse a terceros. No registrar `token_consulta` ni `token_qr` en logs.

## Pruebas críticas

- Reserva múltiple simultánea de último cupo.
- Confirmación/cancelación/repetición de QR en dos dispositivos.
- Solicitud cancelada y pago tardío; no emitir QR y realizar conciliación administrativa.
- Acceso sin sesión a rutas administrativas.
- Cambiar por API pública estado o monto de una reserva (debe fallar).
- Uso reiterado de una misma notificación de pago (idempotencia).
- Restaurar respaldos y verificar consistencia de referencias y archivos.

## Sobre las dependencias

El ZIP no incluye `node_modules`, `.angular/cache` ni secretos del servidor. `npm install` debe descargar `qrcode` y `@types/qrcode` y actualizar el lockfile que se heredó de la versión anterior. Después de ese paso, versiona el nuevo `package-lock.json` para permitir instalaciones reproducibles con `npm ci`.
