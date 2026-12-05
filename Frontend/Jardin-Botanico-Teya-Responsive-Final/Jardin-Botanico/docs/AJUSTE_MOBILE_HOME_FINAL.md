# Teya — Corrección final de desbordamiento móvil del Home

Se aplicaron reglas CSS globales **acotadas a `app-home`** para corregir:

- `home-container` con `width: 100%` y padding adicional bajo `content-box`.
- Tarjetas de «Una visita para cada interés» con anchura del 100 % más padding, que sobresalían del contenedor.
- Acciones de «Conoce Teya» con botones al 100 % más padding, que cortaban el borde derecho.

No hay cambios de TypeScript, Supabase, rutas, Clip ni plantillas. Se conservaron las reglas para tablet y escritorio.

Pruebas sugeridas: a 320, 360, 375, 390 y 430 px inspeccionar las tres tarjetas, los dos botones de «Conoce Teya» y que no exista scroll horizontal. Verificar `npm run build`, desplegar con `npx vercel --prod` y recargar con Ctrl+F5.
