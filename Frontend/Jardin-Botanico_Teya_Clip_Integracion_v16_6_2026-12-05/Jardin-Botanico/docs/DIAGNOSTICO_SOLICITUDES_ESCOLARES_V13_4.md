# Teya v13.4 — Diagnóstico del módulo de solicitudes escolares

## Antes de probar
1. En **el mismo proyecto de Supabase** que usa el frontend, ejecutar en SQL Editor, por este orden:
   - `supabase/migrations/20261204140000_solicitudes_escolares.sql`
   - `supabase/migrations/20261204163000_formato_escolar_obligatorio.sql`
2. Confirmar que las dos sentencias terminaron sin errores. No es suficiente subir los archivos `.sql` al proyecto Angular.
3. Verificar que existe la tabla `public.solicitudes_escolares` y que el bucket `solicitudes-escolares` es **privado**.
4. Verificar que el administrador está registrado en `public.perfiles_admin`, con `id` correspondiente a su usuario de Auth, `rol='admin'` y `activo=true`.
5. Cerrar y volver a iniciar sesión si cambiaron los permisos; actualizar la página.

## Consultas de solo lectura (SQL Editor)

```sql
select to_regclass('public.solicitudes_escolares') as tabla;
select id, public, file_size_limit, allowed_mime_types
from storage.buckets where id = 'solicitudes-escolares';
select policyname, tablename, cmd from pg_policies
where schemaname = 'public' and tablename = 'solicitudes_escolares';
select policyname, cmd from pg_policies
where schemaname = 'storage' and tablename = 'objects' and policyname like 'escolar_%';
```

No deshabilitar RLS ni hacer público el bucket para solucionar errores de permisos. Si persiste un fallo, abrir DevTools → Network / Console y revisar el **código** del error de Supabase (sin compartir tokens, claves ni documentos privados).

## Alertas
La interfaz ahora diferencia los errores de carga de una lista realmente vacía y muestra los mensajes de subida con contraste suficiente. Un fallo de subida de archivo puede indicar ausencia del bucket, rechazo por políticas RLS o tipo/tamaño; no es posible confirmar cuál únicamente con una captura.
