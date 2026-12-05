# Teya · v9.4 — Opiniones y contadores de gestión

## Cambios
- Formulario público: mínimo de 5 y máximo de 1000 caracteres. Se conserva la moderación por administrador y el aviso de normas.
- Contador de opiniones en el menú administrativo: cantidad de opiniones con estado `pendiente`.
- Contador de reservas en el menú administrativo: cantidad de reservas con estado `pendiente`.
- Ambos indicadores se basan en consultas `count: exact` a Supabase bajo el usuario actual, y sólo aparecen si la consulta es válida y el conteo es mayor que cero.
- La consulta de reservas se evita para cuentas editoras desde el layout. Los indicadores se actualizan al navegar, cada minuto mientras se usa el panel, y tras cambiar el estado de una reserva u opinión.
- Opiniones administrativas muestran el `titulo` auténtico de la experiencia asociada desde `experiencias`. Si el registro no está disponible, aparece `Experiencia no disponible`.
- Se conserva la funcionalidad de almacenamiento y moderación; no se modificaron las políticas RLS, tablas ni servicios de autenticación.

## Pruebas recomendadas
1. `npm ci` y `npm run build`.
2. Publicar una opinión de 5 caracteres, otra de 1000; bloquear textos de menos de 5 caracteres reales.
3. Verificar que las opiniones pendientes generen un contador y que desaparezca tras su aprobación o rechazo.
4. Verificar que las reservas pendientes generen un contador y que desaparezca al confirmar o cancelar.
5. Comprobar que los títulos reales se muestran correctamente, incluso en experiencias inactivas. Si RLS no permite leer un título, se informa que la experiencia no está disponible.
6. Verificar permisos de administrador/editor y navegación entre módulos en móvil.

## Limitaciones
En este entorno no hay dependencias Angular instaladas; no se ejecutó `npm run build` ni pruebas E2E. Los indicadores no son notificaciones push: se refrescan al navegar, después de acciones y cada minuto mientras está montado el panel administrativo.
