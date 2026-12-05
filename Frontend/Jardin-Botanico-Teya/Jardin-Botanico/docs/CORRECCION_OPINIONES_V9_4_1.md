# Corrección de publicación de opiniones (v9.4.1)

## Diagnóstico
La v9.4 permite enviar comentarios de 5 a 1000 caracteres, mientras que
`20261118_02_plataforma_integral.sql` creó `opiniones_comentario_check`
con un mínimo de 15 caracteres. Supabase devuelve `23514` en estos casos.
Además, `UNIQUE(usuario_id,experiencia_id)` permite una opinión por cuenta
y experiencia (`23505` si ya existe). Un error de permisos puede producir
`42501`; el mensaje anterior lo confundía con un fallo de conexión.

## Aplicación obligatoria a la base de datos
El ZIP **no modifica automáticamente Supabase**. Ejecutar la migración
`supabase/migrations/20261204_04_opiniones_longitud_minima.sql`
en el proyecto correcto con un proceso de migraciones o el editor SQL
con autorización administrativa. Revisar antes que la restricción original
se llame `opiniones_comentario_check` y que la tabla sea la correcta.
No compartir claves ni credenciales.

## Qué se modificó
- El formulario informa por separado sobre una opinión duplicada,
  un incumplimiento de restricción, sesión caducada y permisos.
- Se mantienen los límites frontend de 5 a 1000 caracteres.
- Se preservan las políticas RLS, la moderación `pendiente` y
  la unicidad por cuenta y experiencia.

## Pruebas recomendadas
1. Ejecutar `npm ci` y `npm run build` localmente.
2. Confirmar en Supabase que la restricción de longitud sea 5–1500.
3. Usar una cuenta autenticada que aún no haya opinado sobre una experiencia.
4. Enviar reseña de 5–14 caracteres (debe quedar `pendiente`).
5. Repetir el envío para esa experiencia (debe mostrar aviso de duplicado).
6. Confirmar que una opinión de 15 caracteres o más también funciona.
7. Verificar aparición en moderación administrativa y que no se publique
   antes de aprobarse.
