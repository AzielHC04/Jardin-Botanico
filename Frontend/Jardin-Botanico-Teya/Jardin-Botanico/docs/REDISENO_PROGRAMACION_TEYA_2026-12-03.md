# Remodelación administrativa Teya · Programación

Esta entrega parte de `Jardin-Botanico_Teya_Remodelacion_Admin_v2_2026-12-03.zip`.

## Alcance visual implementado

- **Eventos** (`/admin/eventos`): encabezado Teya verde, jerarquía y tipografía unificadas, indicadores, editor, tarjetas y filtros refinados. Se conservan sus acciones y validaciones originales.
- **Fotos de eventos** (`/admin/eventos/galerias` y `/admin/eventos/:id/galeria`): encabezados compartidos, tarjetas fotográficas, estados, botones y formularios visualmente consistentes. La carga, edición y eliminación permanecen en los servicios existentes.
- **Experiencias** (`/admin/experiencias`): renovación visual de indicadores, editor, listado y galería asociada. No se alteran sus métodos de guardado ni la gestión de imágenes.
- **Visitas escolares** (`/admin/contenido/paginas/visitas-escolares`): encabezado y presentación propios, editor legible y adaptable. Se conserva el editor compartido de bloques, precio por alumno, datos y validaciones originales. Las nuevas reglas específicas se activan solo para esa página.

## Reglas de diseño

- Se conserva el patrón visual aprobado en Resumen, Reservas y Validación QR.
- Encabezados verdes compactos, tarjetas marfil/blanco, dorado cálido y tipografías Playfair Display / Nunito Sans.
- Iconografía semántica en lugar de estrellas abstractas (Experiencias usa ubicación/recorrido).
- No se cambiaron Supabase, autenticación, permisos, rutas ni servicios.

## Validación requerida en un entorno con dependencias

```sh
npm ci
npm run build
```

La compilación no está confirmada en el entorno de esta entrega porque no hay `node_modules` ni Angular CLI (`ng`). Se verificó que las etiquetas HTML de los cuatro componentes están balanceadas y que sus hojas de estilo no producen errores de nivel superior en el analizador CSS.

Comprobar adicionalmente el formulario crear/editar, filtros y activación de Eventos y Experiencias; carga y orden de fotografías; guardado de paquetes/precios de Visitas escolares; y diseño responsive (móvil/tableta/escritorio).
