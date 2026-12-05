-- JARDÍN BOTÁNICO DE TEYA — DIAGNÓSTICO PREVIO (SOLO LECTURA)
-- Ejecutar en Supabase > SQL Editor, sobre tu proyecto de pruebas.
-- No crea, modifica ni elimina datos, políticas, funciones o tablas.
-- Ejecutar cada bloque 1/5 a 5/5 por separado si SQL Editor solo enseña el último resultado.
-- Copiar resultados de estas 5 consultas; NO pegar datos personales ni claves.

-- 1/5 — Requisitos mínimos de la migración. Deben estar TODOS en OK.
WITH requeridos(tipo,objeto) AS (
  VALUES
  ('tabla','public.eventos'),
  ('tabla','public.reservas'),
  ('tabla','public.experiencias'),
  ('tabla','public.perfiles_admin'),
  ('tabla','public.contenido_paginas'),
  ('tabla','auth.users'),
  ('funcion','public.puede_gestionar_contenido()'),
  ('funcion','public.actualizar_updated_at()'),
  ('funcion','pg_catalog.gen_random_uuid()')
)
SELECT tipo, objeto,
  CASE
    WHEN tipo='tabla' AND to_regclass(objeto) IS NOT NULL THEN 'OK'
    WHEN tipo='funcion' AND to_regprocedure(objeto) IS NOT NULL THEN 'OK'
    ELSE 'FALTA'
  END AS estado
FROM requeridos
ORDER BY tipo, objeto;

-- 2/5 — Columnas consumidas por la migración; ningún FALTA.
WITH columnas(tabla,campo,tipo_esperado) AS (
  VALUES
  ('eventos','id','uuid'),
  ('eventos','activo','boolean'),
  ('eventos','fecha_inicio','timestamp'),
  ('eventos','fecha_fin','timestamp'),
  ('eventos','requiere_pago','boolean'),
  ('eventos','cupo_total','integer'),
  ('eventos','precio','numeric'),
  ('eventos','moneda','text'),
  ('eventos','titulo','text'),
  ('experiencias','id','uuid'),
  ('reservas','id','uuid'),
  ('reservas','evento_id','uuid'),
  ('reservas','nombre','text'),
  ('reservas','email','text'),
  ('reservas','telefono','text'),
  ('reservas','cantidad_personas','integer'),
  ('reservas','mensaje','text'),
  ('reservas','estado','text'),
  ('reservas','precio_unitario','numeric'),
  ('reservas','monto_total','numeric'),
  ('reservas','moneda','text'),
  ('reservas','created_at','timestamp'),
  ('contenido_paginas','pagina','text'),
  ('contenido_paginas','seccion','text'),
  ('contenido_paginas','clave','text'),
  ('contenido_paginas','idioma','text'),
  ('contenido_paginas','etiqueta','text'),
  ('contenido_paginas','titulo','text'),
  ('contenido_paginas','texto','text'),
  ('contenido_paginas','texto_secundario','text'),
  ('contenido_paginas','orden','integer')
)
SELECT e.tabla, e.campo, e.tipo_esperado,
       coalesce(c.data_type, '(no existe)') AS tipo_actual,
       CASE
         WHEN c.column_name IS NULL THEN 'FALTA'
         WHEN e.tipo_esperado='timestamp' AND c.data_type LIKE 'timestamp%' THEN 'OK'
         WHEN e.tipo_esperado='text' AND c.data_type IN ('text','character varying') THEN 'OK'
         WHEN e.tipo_esperado='numeric' AND c.data_type IN ('numeric','double precision','real') THEN 'OK'
         WHEN e.tipo_esperado=c.data_type THEN 'OK'
         ELSE 'REVISAR_TIPO'
       END AS estado
FROM columnas e
LEFT JOIN information_schema.columns c
  ON c.table_schema='public'
 AND c.table_name=e.tabla
 AND c.column_name=e.campo
ORDER BY e.tabla, e.campo;

-- 3/5 — RLS actual y funciones de triggers de tablas existentes.
SELECT n.nspname AS esquema, c.relname AS tabla,
       c.relrowsecurity AS rls_habilitado,
       c.relforcerowsecurity AS rls_forzado
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public'
  AND c.relname IN ('reservas','eventos','experiencias','perfiles_admin','contenido_paginas')
  AND c.relkind IN ('r','p')
ORDER BY c.relname;

-- 4/5 — Políticas existentes de reservas (serán reemplazadas por la migración).
SELECT policyname AS politica, cmd AS operacion, roles,
       qual AS condicion_lectura, with_check AS condicion_escritura
FROM pg_catalog.pg_policies
WHERE schemaname='public' AND tablename='reservas'
ORDER BY policyname;

-- 5/5 — Triggers actuales de reservas y versión del motor PostgreSQL.
SELECT t.tgname AS trigger,
       pg_catalog.pg_get_triggerdef(t.oid, true) AS definicion
FROM pg_catalog.pg_trigger t
WHERE t.tgrelid=to_regclass('public.reservas')
  AND NOT t.tgisinternal
ORDER BY t.tgname;

SELECT current_setting('server_version') AS version_postgresql;
