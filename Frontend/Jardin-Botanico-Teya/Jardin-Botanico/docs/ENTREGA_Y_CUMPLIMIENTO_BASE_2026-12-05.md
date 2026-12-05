# Teya — entrega operativa y fundamento legal (México / Yucatán)

**Estado:** base técnica para revisión empresarial, NO certificación de cumplimiento legal ni autorización de cobros reales.

## Cambios implementados

1. Rutas públicas `/legal/terminos`, `/legal/privacidad`, `/legal/cookies`, `/legal/cancelaciones`, visibles desde el footer.
2. Textos base con advertencias explícitas cuando falta información empresarial o una política comercial aprobada.
3. Registro de cuentas: casilla obligatoria para aceptar términos, enlace al aviso de privacidad (informativo; no se fuerza consentimiento promocional) y versión de términos enviada en el alta.
4. Migración `20261205010000_evidencias_terminos_registro.sql`: evidencia mínima en PostgreSQL con usuario, versión y hora generada por servidor. **No garantiza por sí sola prueba de identidad ni consentimiento jurídicamente válido**; los metadatos provienen del cliente y el usuario no debe tener acceso de escritura a la tabla.

## Antes de entregar: pruebas imprescindibles

- `npm ci` y `npm run build` sin errores. Verificar rutas legales y footer en escritorio/móvil.
- Confirmar que crear cuenta sin marcar términos está bloqueado; con términos y correo válido sí puede registrarse. Verificar flujo de correo de confirmación, inicio, recuperación y cierre de sesión.
- Aplicar la migración en SQL Editor. Registrar **una cuenta nueva de prueba** y consultar, con acceso SQL administrativo: `select usuario_id,documento,version_documento,aceptado_en from public.aceptaciones_legales order by id desc limit 5;` No debe ser accesible desde API pública. Usuarios antiguos no se rellenan artificialmente.
- Solicitudes escolares: enviar formato firmado de prueba, revisar estado, descargar documento privado y comprobar RLS con una cuenta ajena.
- Reservas, cupos, opiniones y QR: probar usos válidos, inválidos, repetidos y anulados, tanto de visitante como de administrador.
- Contacto: validar mapa, teléfono, correo y WhatsApp reales. Revisar `index.html` y los dominios configurados en Supabase Auth.
- Garantizar backups, HTTPS, cabeceras de seguridad, monitoreo, permisos de Storage, rate limiting y medidas antibot.

## Clip: BLOQUEADO hasta homologación y autorización

El código actual usa funciones Edge `clip-crear-checkout` y `clip-webhook`, deshabilitadas salvo `CLIP_HABILITADO=true`. **No habilitar esa variable durante la entrega**. Los scripts actuales esperan `CLIP_AUTH_TOKEN`; las credenciales recibidas son `CLIP_API_KEY` y `CLIP_API_SECRET`. **No son intercambiables automáticamente.** Verificar la documentación y el producto de Clip asociado a las credenciales, autenticar la solicitud según contrato vigente, probar callbacks y conciliación, y solo después configurar secretos *en servidor*.

- Nunca publicar los secretos en Angular, ZIP, Git o consola.
- Mantener QR y reservas sin confirmación hasta verificar el cobro mediante servidor.
- Definir si habrá reembolsos, quién los autoriza y cómo se registran; no automatizar montos sin política empresarial.

## Información legal que debe proporcionar/aprobar la empresa

- Identidad legal del operador, domicilio, RFC cuando corresponda, medios para contacto y ejercicio de derechos ARCO.
- Tratamientos reales, proveedores, transferencias, finalidades y plazos de conservación/eliminación de datos y documentos escolares.
- Política comercial: cancelaciones, anticipos, inasistencia, cambios, reembolsos, eventos cancelados y procedimientos de atención.
- Inventario real de cookies, tecnologías de almacenamiento y servicios de terceros. Si incorporan medición no esencial, analizar consentimiento apropiado.
- Fecha de entrada en vigor y versión final de cada documento; ante cambios posteriores actualizar versión/registro correspondiente.
- Contratos, permisos y obligaciones locales pertinentes para la operación en Mérida/Yucatán, según actividad y domicilio reales.

## Referencias normativas para revisión

- Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 20-03-2025, reformas posteriores): https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf
- PROFECO — Monitoreo de tiendas virtuales: https://www.profeco.gob.mx/tiendasvirtuales/

**Advertencia:** los borradores legales publicados informan el estado preliminar. La revisión de los responsables jurídicos/comerciales sigue pendiente. No afirmar que el sitio cumple el 100% de requisitos legales ni activar ventas reales sin completar esas validaciones.
