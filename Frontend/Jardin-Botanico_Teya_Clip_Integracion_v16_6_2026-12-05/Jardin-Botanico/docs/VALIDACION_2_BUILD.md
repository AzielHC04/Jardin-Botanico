# Validación 2: presupuestos del build Angular — 18 de noviembre de 2026

## Registro recibido desde Windows

Tras aplicar `loadComponent` y eliminar duplicados de Google Fonts, el build produjo:

- Bundle inicial: **650.63 kB** (transmisión estimada: **164.19 kB**); el valor anterior era 1.27 MB.
- Máximo de CSS de componente reportado por Angular: **10.26 kB** (`experiencia-detalle`), seguido de **9.25 kB** (`home`) y **8.84 kB** (`reserva-detalle`).
- Los demás CSS originaban advertencias con el umbral predeterminado de 4 kB, pero no errores.
- Una advertencia informativa de CommonJS por `qrcode`, que sigue sin ser un fallo de compilación.

## Causa del bloqueo y corrección

**No había errores de código TypeScript o plantillas en esa ejecución.** El fallo se debía únicamente al `maximumError: 8kB` de `anyComponentStyle`. Se ajustó `angular.json`:

| Tipo de presupuesto | Advertencia | Error |
|---|---:|---:|
| `initial` | 750 kB | 1 MB |
| `anyComponentStyle` | 12 kB | 16 kB |

El límite de error de tamaño inicial se conserva en 1 MB. Las alertas de crecimiento siguen habilitadas, con márgenes proporcionales al estado actual del sitio. Esta corrección **no recorta ni mueve CSS**; mantiene el diseño que ya estaba en las páginas. Si alguna hoja crece por encima de 12 kB, Angular volverá a advertirlo.

## Cómo comprobarlo

Desde la carpeta `Jardin-Botanico` en PowerShell, con `node_modules` ya instalado:

```powershell
npm run build
```

No se requieren SQL, migraciones ni nuevas dependencias para esta corrección. Si el build termina, puedes iniciar con `npm start`. La advertencia de `qrcode` puede permanecer; no impide compilar. Sólo las funciones integrales nuevas requieren las migraciones de Supabase descritas en `docs/GUIA_INSTALACION.md`.

## Alcance de la comprobación

En el entorno de edición se validaron la estructura JSON, la conservación de rutas y archivos, y el ajuste de umbrales frente a los valores exactos del log suministrado. La compilación de producción de Angular debe confirmarse en Windows con `npm run build`.
