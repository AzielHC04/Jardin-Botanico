# Teya v13.6.1 — Corrección de migración SQL

La migración v13.6 fallaba con P0001: «Solo un administrador puede actualizar solicitudes» porque el trigger `solicitudes_escolares_proteger` invoca una verificación de administrador de Teya durante el UPDATE del SQL Editor.

## Procedimiento

1. Confirma que las migraciones iniciales v13 y v13.3 se aplicaron.
2. Haz un respaldo de la tabla si contiene información real.
3. Ejecuta la versión CORREGIDA del archivo `supabase/migrations/20261204180000_solicitudes_escolares_tres_estados.sql` desde Supabase SQL Editor, como propietario del esquema (habitualmente la conexión postgres del proyecto).
4. Verifica el resultado:

```sql
SELECT estado, COUNT(*) FROM public.solicitudes_escolares GROUP BY estado ORDER BY estado;
SELECT tgname, tgenabled FROM pg_trigger WHERE tgrelid = 'public.solicitudes_escolares'::regclass AND tgname = 'solicitudes_escolares_proteger';
```

El trigger debe tener `tgenabled = 'O'` (habilitado). Las solicitudes históricas en revisión o con información adicional pasan a pendiente; el resto conserva su estado.

## Seguridad

La operación está contenida en una única transacción: se desactiva solo el trigger indicado durante la migración y se vuelve a habilitar antes del COMMIT. El bloqueo de tabla impide que sesiones concurrentes aprovechen ese intervalo. Si alguna instrucción falla, la transacción se revierte (incluida la desactivación del trigger). La migración no elimina ni modifica las políticas RLS, ni hace público el bucket de documentos.
