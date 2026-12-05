# Jardín Botánico de Teya — entrega final (5 de diciembre de 2026)

## Alcance
Esta entrega parte de la versión v16.8 y mantiene Angular 19, Supabase Auth/DB/Storage/Edge Functions, reserva autenticada, tickets y QR, páginas públicas, administración, documentación legal provisional, despliegue Vercel y funciones Clip.

## Ajuste final de presupuesto CSS y responsive
Se localizaron tres hojas de componente por encima de la restricción `anyComponentStyle` de Angular (`16 kB`): Home, administración de Eventos y administración de Experiencias. Se trasladaron las reglas editoriales de esas tres hojas a `src/styles.css`, delimitadas a `app-home`, `app-admin-eventos` y `app-admin-experiencias`, respectivamente. Los archivos de componente resultantes están por debajo de 16 kB, sin aumentar el presupuesto Angular. Las reglas responsive globales de v16.7 se mantienen posteriores a las reglas trasladadas para conservar sus prioridades en móvil.

No se ha alterado el comportamiento de reservas, pagos, QR, autenticación ni la base de datos en esta revisión. Se amplió `.gitignore` para excluir secretos locales y `.vercel/` de futuras entregas por Git.

## Comprobaciones estructurales completadas
- ZIP íntegro y árbol de archivos completo.
- `vercel.json` para rutas internas SPA presente y JSON válido.
- Ningún CSS de componente supera 16 kB.
- `CLIP_HABILITADO` y `clipHabilitado` permanecen desactivados en el código entregado.
- Archivos de Edge Functions incluidos: `clip-crear-checkout`, `clip-webhook`, `clip-consultar-pago`.
- No se incluyen `node_modules`, `.env.local`, archivos de secretos de Clip ni `.vercel/`.

## Pruebas que NO pudo ejecutar esta revisión
No se pudo completar `npm ci` con caché offline (falta `@types/qrcode`); por ello no se garantiza un `npm run build` exitoso ni se realizaron pruebas E2E de navegadores/servicios externos desde este entorno. Ejecutar desde la carpeta con `package.json`:

```bash
npm ci
npm run build
```

Comprobar en móviles de 320, 375, 390 y 430 px y tableta 768 px: Home y carrusel, navegación móvil, lista y detalle de Eventos/Experiencias, reservas, comprobantes y QR de 48 caracteres, Jardín/Flora, Visitas escolares, Contacto, páginas legales y formularios administrativos. Comprobar apertura directa y recarga en rutas internas publicadas en Vercel.

## Antes de realizar cobros reales
- **Clip Live**: `CLIP_HABILITADO=false` en Supabase y `clipHabilitado: false` en Angular. No habilitar antes de una prueba productiva autorizada y de verificación de webhooks, notificaciones tardías, reembolsos y reconciliación de pagos. Las Edge Functions del ZIP sólo se aplican al servidor después de desplegarlas; empaquetar NO actualiza las funciones que ya estén desplegadas.
- **Legal**: términos, aviso de privacidad, cookies y cancelaciones son borradores y requieren aprobación y datos definitivos de la empresa.
- **Autenticación/correo**: el límite de correo de Supabase no se resuelve automáticamente con el cambio de plan. La empresa debe configurar SMTP si necesita mayor capacidad y completar dominio/remitente.
- **Alojamiento**: el sitio provisional de Vercel Hobby se usa como demostración académica, no operación comercial real.
- Las migraciones SQL existentes se ejecutan únicamente si aún no están aplicadas; no ejecutar indiscriminadamente contra una BD productiva.

## Transferencia a la empresa
Entregar documentación, respaldos, instrucciones de despliegue y control de acceso mediante transferencia de cuentas/autorizaciones; no distribuir claves privadas en ZIP o repositorio. Validar permisos administrativos y RLS desde cuentas diferenciadas, no sólo con un usuario administrador.
