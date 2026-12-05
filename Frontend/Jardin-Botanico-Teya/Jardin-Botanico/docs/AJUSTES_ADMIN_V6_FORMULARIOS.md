# Teya v6 · Detalles de formularios y carga de imágenes

- Se corrigió el marcado de los asteriscos obligatorios en Fichas botánicas para que queden junto a su etiqueta.
- Se consolidó el aspecto de los botones «Seleccionar imagen» en los editores administrativos mediante estilos compartidos.
- Se estandarizó el selector nativo de archivos para fichas botánicas, respetando el evento `(change)` y la carga existente.
- Se añadió uniformidad de tipografía, jerarquía y campos para editores abiertos desde botones «+ Nuevo» y rutas administrativas.
- No se modificaron servicios, consultas de datos, controles de acceso ni gestión de imágenes.

## Verificaciones manuales recomendadas

1. Abrir «+ Nueva ficha» y revisar nombre común, científico y URL en 320, 768 y 1440 px.
2. Probar selección y subida de fotografía de ficha botánica.
3. Probar «+ Nuevo evento», «+ Nueva experiencia», «+ Nueva colección» y «+ Nuevo banner».
4. Probar selección de fotografía en todos los formularios, incluidas galerías y Editar Inicio.
5. Ejecutar `npm ci` y `npm run build` localmente.

*Nota:* el build no está comprobado en este entorno.
