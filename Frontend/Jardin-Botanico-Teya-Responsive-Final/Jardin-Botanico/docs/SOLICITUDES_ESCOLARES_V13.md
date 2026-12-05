# Solicitudes escolares · v13

## Activación obligatoria
Ejecutar `supabase/migrations/20261204140000_solicitudes_escolares.sql` en Supabase (SQL Editor o migraciones) **antes de probar**. No basta con sustituir archivos del frontend. El bucket es privado. Las políticas aplican a cuentas autenticadas. Verificar que `perfiles_admin.rol='admin'` y `activo=true` para el personal que revisará archivos.

## Alcance
- Formulario visible para todos, envío disponible únicamente con sesión iniciada.
- PDF/DOCX opcional (máximo 5 MB), guardado privado bajo el ID del usuario y solicitud.
- Folio generado por base de datos; no hay aprobación ni reserva automáticas.
- Menú admin: Solicitudes escolares, filtros, conteo de pendientes, estado y observaciones.
- Los archivos privados se abren con enlaces temporales de 60 segundos, sólo si Supabase autoriza la lectura.

## Pruebas
1. Ejecutar `npm ci && npm run build`.
2. Comprobar que sin iniciar sesión se indica el requisito de autenticación.
3. Enviar solicitud con cuenta de prueba; probar con archivo y sin archivo.
4. Confirmar folio y lectura únicamente por autor y administrador, no por otro visitante.
5. Cambiar estado a `en_revision`, guardar y verificar contador.
6. Comprobar que no se generan reservas, pagos o tickets.

## Limitaciones operativas antes de producción
- Supabase Storage valida tamaño y MIME declarado, **no equivale a un escáner antimalware**. Incorporar análisis de archivos al recibirlos antes de abrir documentos de instituciones externas.
- Añadir política de retención, avisos de privacidad y mecanismos de supresión de documentos; revisar con asesoría legal las obligaciones aplicables.
- No hay envío automático de correo ni aceptación/rechazo notificado al visitante: el equipo debe comunicarse directamente.
- Se requiere cuenta registrada; en una segunda fase puede estudiarse formulario sin login con captcha y procesamiento de servidor que proteja archivos y evite spam.
