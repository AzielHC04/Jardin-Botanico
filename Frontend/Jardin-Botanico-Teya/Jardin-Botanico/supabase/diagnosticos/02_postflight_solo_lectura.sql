-- JARDÍN BOTÁNICO DE TEYA — VERIFICACIÓN POSTERIOR (SOLO LECTURA)
-- Ejecutar SOLO después de que la migración haya terminado sin errores.
-- No inserta datos ni genera reservas o tickets.

-- 1/5 — Tablas nuevas, todas deben indicar OK y rls_habilitado=true.
WITH esperadas(nombre) AS (
 VALUES ('perfiles_usuario'),('pagos_clip'),('recursos_multimedia'),('fichas_botanicas'),('opiniones')
)
SELECT e.nombre,
 CASE WHEN c.oid IS NULL THEN 'FALTA' ELSE 'OK' END AS estado,
 c.relrowsecurity AS rls_habilitado
FROM esperadas e
LEFT JOIN pg_catalog.pg_class c ON c.oid=to_regclass('public.'||e.nombre)
ORDER BY e.nombre;

-- 2/5 — Columnas añadidas a reservas, deben existir.
WITH esperadas(nombre) AS (
 VALUES ('folio'),('usuario_id'),('token_consulta'),('token_qr'),
        ('estado_pago'),('estado_acceso'),('expira_en'),('acceso_validado_en')
)
SELECT e.nombre,
 CASE WHEN c.column_name IS NULL THEN 'FALTA' ELSE 'OK' END AS estado,
 c.data_type AS tipo
FROM esperadas e
LEFT JOIN information_schema.columns c ON c.table_schema='public'
 AND c.table_name='reservas' AND c.column_name=e.nombre
ORDER BY e.nombre;

-- 3/5 — RPC y permisos efectivos; confirmar pago: solo service_role.
WITH funciones(nombre,firma,rol,esperado) AS (
 VALUES
 ('registrar_reserva_segura','public.registrar_reserva_segura(uuid,text,text,text,integer,text)','anon',true),
 ('registrar_reserva_segura','public.registrar_reserva_segura(uuid,text,text,text,integer,text)','authenticated',true),
 ('cupo_disponible','public.cupo_disponible(uuid)','anon',true),
 ('consultar_ticket','public.consultar_ticket(text)','anon',true),
 ('validar_acceso_qr','public.validar_acceso_qr(text)','anon',false),
 ('validar_acceso_qr','public.validar_acceso_qr(text)','authenticated',true),
 ('confirmar_pago_clip','public.confirmar_pago_clip(text,numeric,text)','anon',false),
 ('confirmar_pago_clip','public.confirmar_pago_clip(text,numeric,text)','authenticated',false),
 ('confirmar_pago_clip','public.confirmar_pago_clip(text,numeric,text)','service_role',true)
)
SELECT nombre, rol,
 CASE WHEN to_regprocedure(firma) IS NULL THEN 'FUNCION_NO_EXISTE'
 WHEN coalesce(has_function_privilege(rol,to_regprocedure(firma),'EXECUTE'),false)=esperado THEN 'OK'
 ELSE 'REVISAR_PERMISO' END AS estado
FROM funciones ORDER BY nombre,rol;

-- 4/5 — Permisos de tablas privadas.
SELECT 'reservas' AS tabla, 'anon' AS rol,
 has_table_privilege('anon','public.reservas','SELECT') AS lectura_permitida,
 false AS lectura_esperada
UNION ALL
SELECT 'reservas','authenticated',
 has_table_privilege('authenticated','public.reservas','SELECT'),true
UNION ALL
SELECT 'reservas','anon',has_table_privilege('anon','public.reservas','INSERT'),false;

-- 5/5 — Políticas efectivas de reservas; deben ser 3 y sin políticas heredadas.
SELECT policyname, cmd, roles,
 qual AS condicion_lectura, with_check AS condicion_escritura
FROM pg_catalog.pg_policies
WHERE schemaname='public' AND tablename='reservas'
ORDER BY policyname;
