# Remodelación administrativa Teya — Resumen, Reservas y Validación QR

## Alcance

- Tipografía Nunito Sans incorporada y Playfair Display conservada, sin reemplazar los estilos del sitio público o el login.
- Tokens visuales específicos del contenedor `.teya-admin` en `src/styles.css`.
- Ajustes responsivos y visuales de sidebar, encabezado y Resumen.
- Reservas: nueva composición, indicadores, filtros con estado accesible, búsqueda combinada por nombre, folio y correo, conservación de las acciones y restricciones de pago.
- Validación QR: nuevo CSS independiente de `portal-cliente.css`, interfaz para cámara o token manual, mensajes de validación y ayuda de uso.
- Sin cambios en Supabase, RLS, autenticación, generación de tickets ni servicios del backend.

## Verificación pendiente

La instalación de dependencias (`npm ci`) no terminó dentro del tiempo disponible del entorno. No se pudo ejecutar y confirmar `npm run build` ni inspeccionar las pantallas en un navegador real. Este paquete **no debe considerarse validado para producción** hasta completar las verificaciones.

En una máquina con Node y acceso al registro npm:

```bash
npm ci
npm run build
npm start
```

Validar rutas `/admin`, `/admin/reservas`, `/admin/validar-qr` con un usuario administrador. Comprobar visualmente a 390, 768, 1024 y 1440 px. Probar búsquedas, todos los filtros, confirmación con/sin pago acreditado, cancelación, código QR válido, repetido, inválido, denegado, ausencia de cámara/permisos y cierre de recursos de cámara al salir.

## Archivos cambiados

- `src/index.html`
- `src/styles.css`
- `src/app/pages/admin-layout/admin-layout.component.html`
- `src/app/pages/admin-layout/admin-layout.component.css`
- `src/app/pages/admin-dashboard/admin-dashboard.component.html`
- `src/app/pages/admin-dashboard/admin-dashboard.component.css`
- `src/app/pages/admin-reservas/admin-reservas.component.html`
- `src/app/pages/admin-reservas/admin-reservas.component.css`
- `src/app/pages/admin-reservas/admin-reservas.component.ts`
- `src/app/pages/admin-validar-qr/admin-validar-qr.component.html`
- `src/app/pages/admin-validar-qr/admin-validar-qr.component.css` (nuevo)
- `src/app/pages/admin-validar-qr/admin-validar-qr.component.ts`
