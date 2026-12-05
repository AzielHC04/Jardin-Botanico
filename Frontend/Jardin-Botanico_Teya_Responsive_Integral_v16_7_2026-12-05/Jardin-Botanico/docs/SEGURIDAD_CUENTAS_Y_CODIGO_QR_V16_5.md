# v16.5 — Seguridad de cuentas y código QR

## Contraseñas

Tanto usuarios como administradores utilizan Supabase Auth. Desde «Mi cuenta → Cambiar contraseña» y «Panel admin → Cambiar contraseña», se solicita la clave actual, nueva clave (mínimo 8 caracteres) y confirmación. La clave actual se verifica contra Supabase Auth mediante `signInWithPassword`, seguida por `updateUser`. No se almacena la clave en tablas propias, ni se incluyen credenciales en el ZIP. La recuperación por correo sigue su flujo independiente y depende de SMTP.

## Códigos de entrada

En el comprobante se muestra `token_qr` únicamente cuando la reserva está confirmada, el acceso disponible y se ha generado el QR. Es el mismo valor que contiene el QR y que recibe `validar_acceso_qr`. Su longitud es de 48 caracteres conforme a la función SQL existente. El código es una credencial de entrada de un solo uso: no se añade a listados públicos, URLs, correos ni registros de consola; sólo al comprobante privado ya existente. Los enlaces privados al ticket deben custodiarse.

## Pruebas recomendadas

1. `npm run build`.
2. Con usuario visitante: ingresar contraseña actual incorrecta, verificar rechazo y luego actualizar correctamente; cerrar sesión e ingresar con clave nueva.
3. Con administrador: «Cambiar contraseña» en el panel y repetir las pruebas; confirmar que el perfil administrador continúa activo.
4. Comprobante pendiente: no mostrar QR ni token. Comprobante confirmado: mostrar ambos, copiar código y validar una sola vez desde el panel QR; segundo intento debe rechazarse.
5. Comprobar el diseño responsivo y la impresión.

No se necesitan migraciones SQL adicionales.
