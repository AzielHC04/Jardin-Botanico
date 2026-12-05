# Teya · Experiencias v9.3 · Opiniones

Se actualizaron únicamente los archivos del componente `opiniones-experiencia`:
- Campo de comentario con altura fija y desplazamiento interno (sin redimensionamiento manual).
- Límite de 1,000 caracteres, contador visible y validación previa al envío.
- Texto transparente sobre revisión previa y publicación de críticas respetuosas.
- Botón «Publicar opinión» y confirmación precisa de recepción (no publicación inmediata).
- Mejoras de etiquetas, accesibilidad, mensajes y estados de envío.

El servicio continúa guardando las opiniones con estado `pendiente`. No se alteran la base de datos, las políticas RLS ni la moderación administrativa.

Verificación pendiente en entorno con dependencias Angular instaladas: `npm ci && npm run build`, envío autenticado de una reseña, recepción de confirmación y aprobación posterior en administración.
