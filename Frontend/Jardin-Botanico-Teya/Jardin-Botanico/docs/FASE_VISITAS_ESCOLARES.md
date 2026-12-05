# Visitas escolares | Etapa 1 — publicación y contenido administrable

## Qué incluye

- Ruta pública nueva **`/visitas-escolares`**, enlazada desde navbar y footer.
- Presentación institucional y cuatro espacios: jardín de orquídeas, epifitario, jardín acuático y recorridos botánicos interpretativos.
- Paquetes **Visita Botánica ($80 MXN por alumno)** y **Experiencia Educativa Botánica ($120 MXN por alumno)**.
- Horario **9:00 a. m. a 2:00 p. m.**, beneficios y ocho condiciones generales basadas íntegramente en el archivo proporcionado por la organización.
- Descarga del formato oficial revisado en `/docs/visitas-escolares/requerimientos-visitas-escolares.docx`.
- Edición desde `Admin → Contenido → Editar Visitas escolares` o `/admin/contenido/paginas/visitas-escolares`, incluyendo **precios numéricos**.
- Español como información oficial de base; preparado para guardar versiones en inglés desde el editor. Cuando una sección no esté traducida, se muestra en español.

## Instalación — realizar una sola vez

1. Extraer el ZIP y usar el proyecto actualizado.
2. En **Supabase → SQL Editor**, ejecutar `supabase/migrations/20261119_03_visitas_escolares_contenido.sql`.
3. El SQL **solo inserta contenido** en la tabla existente `contenido_paginas` y usa `ON CONFLICT DO NOTHING`; no modifica las reservas, pagos, cuentas, RLS ni la tabla `eventos`.
4. La tabla `contenido_paginas` ya debe estar expuesta en **Data API** como en la fase anterior. No habilitar exposición automática de nuevas tablas o funciones.
5. `npm run build` y `npm start`.

## Pruebas de aceptación

1. Abrir `/visitas-escolares`; verificar los dos paquetes, precios, horarios y las **ocho condiciones** completas.
2. Pulsar **Descargar formato** y comprobar que el DOCX se abre y contiene datos generales, logística y espacio para firma del responsable.
3. Iniciar sesión como administrador y abrir `/admin/contenido/paginas/visitas-escolares`.
4. Cambiar una descripción, guardar, volver a la página pública y verificar el cambio.
5. Cambiar temporalmente el precio de una visita, guardar, comprobar que se muestre con formato MXN, y restaurar el importe oficial.
6. Abrir en móvil y comprobar que tarjetas, paquetes y botones no se superpongan.
7. Verificar que **no se creó ninguna reserva ni cobro** al descargar el formato.

## Regla de operación

La institución debe completar y firmar el DOCX y remitirlo mediante los **medios de contacto** publicados. Una solicitud **no equivale** a una reserva confirmada. Según las condiciones originales: mínimo de 10 alumnos para precio preferencial, al menos 5 días naturales de anticipación y anticipo del 30 % después de la comprobación de disponibilidad; el 70 % restante se liquida el día de la visita. La confirmación y el anticipo se coordinan con administración.

## Siguiente etapa: envío de formatos desde el sitio

La recepción digital de archivos **todavía no está implementada**; se construirá en una segunda etapa con `solicitudes_visitas_escolares`, almacenamiento privado, funciones seguras, límites de tamaño/tipo, validación anti-abuso, estados administrativos, correos y política de retención. **No se reutilizarán** la tabla de reservas de eventos ni los tickets QR para solicitudes escolares. No se solicitará información de menores individualmente.

Antes de incorporar cobros automáticos, la organización debe confirmar políticas de reprogramación, anticipo y facturación. Las integraciones de Clip/Perplexity permanecen sin activar.

## Fuentes proporcionadas

- `Información para pagina web.docx`: texto institucional, paquetes, beneficios y condiciones generales.
- `DOCUMENTO requerimientos para escuelas.docx`: formulario de requisitos; se conservó el contenido, se aclaró la referencia a la sección web de condiciones y se habilitaron campos de firma/fecha en una sola página.
