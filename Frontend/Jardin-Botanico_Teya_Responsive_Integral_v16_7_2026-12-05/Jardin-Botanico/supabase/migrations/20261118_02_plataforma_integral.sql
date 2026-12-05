-- JARDÍN BOTÁNICO DE TEYA | ampliación aditiva; NO elimina datos existentes.
-- REQUIERE: tablas eventos, reservas, experiencias, perfiles_admin, contenido_paginas,
-- funciones public.puede_gestionar_contenido() y public.actualizar_updated_at().
-- Ejecutar DESPUÉS de supabase_contenido_paginas.sql.
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Identidades de visitantes (independientes de los perfiles administrativos).
CREATE TABLE IF NOT EXISTS public.perfiles_usuario (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre text NOT NULL DEFAULT '',
  telefono text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.perfiles_usuario ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "usuario_leer_propio" ON public.perfiles_usuario;
CREATE POLICY "usuario_leer_propio" ON public.perfiles_usuario
  FOR SELECT TO authenticated USING (auth.uid() = id OR public.puede_gestionar_contenido());
DROP POLICY IF EXISTS "usuario_editar_propio" ON public.perfiles_usuario;
CREATE POLICY "usuario_editar_propio" ON public.perfiles_usuario
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "usuario_insertar_propio" ON public.perfiles_usuario;
CREATE POLICY "usuario_insertar_propio" ON public.perfiles_usuario
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE OR REPLACE FUNCTION public.crear_perfil_usuario()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.perfiles_usuario(id, nombre)
  VALUES (NEW.id, coalesce(NEW.raw_user_meta_data->>'nombre', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS auth_crear_perfil_usuario ON auth.users;
CREATE TRIGGER auth_crear_perfil_usuario AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.crear_perfil_usuario();
INSERT INTO public.perfiles_usuario(id, nombre)
SELECT id, coalesce(raw_user_meta_data->>'nombre','') FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- Reserva segura / cupos / acceso. Se conservan las columnas originales.
ALTER TABLE public.reservas
  ADD COLUMN IF NOT EXISTS folio text,
  ADD COLUMN IF NOT EXISTS usuario_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS token_consulta text,
  ADD COLUMN IF NOT EXISTS token_qr text,
  ADD COLUMN IF NOT EXISTS estado_pago text NOT NULL DEFAULT 'no_requerido',
  ADD COLUMN IF NOT EXISTS estado_acceso text NOT NULL DEFAULT 'no_emitido',
  ADD COLUMN IF NOT EXISTS expira_en timestamptz,
  ADD COLUMN IF NOT EXISTS acceso_validado_en timestamptz;
UPDATE public.reservas SET folio = 'TEYA-' || upper(substr(replace(id::text,'-',''),1,12)) WHERE folio IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS reservas_folio_unico ON public.reservas(folio);
CREATE UNIQUE INDEX IF NOT EXISTS reservas_token_consulta_unico ON public.reservas(token_consulta);
CREATE UNIQUE INDEX IF NOT EXISTS reservas_token_qr_unico ON public.reservas(token_qr);
CREATE INDEX IF NOT EXISTS reservas_usuario_idx ON public.reservas(usuario_id);
CREATE INDEX IF NOT EXISTS reservas_cupo_idx ON public.reservas(evento_id, estado, estado_pago, expira_en);

ALTER TABLE public.reservas DROP CONSTRAINT IF EXISTS reservas_estado_pago_check;
ALTER TABLE public.reservas ADD CONSTRAINT reservas_estado_pago_check
  CHECK (estado_pago IN ('no_requerido','pendiente','pagado','fallido','reembolsado'));
ALTER TABLE public.reservas DROP CONSTRAINT IF EXISTS reservas_estado_acceso_check;
ALTER TABLE public.reservas ADD CONSTRAINT reservas_estado_acceso_check
  CHECK (estado_acceso IN ('no_emitido','disponible','utilizado','invalidado'));

-- Cupo disponible calculado en la BD; los pagos pendientes vencidos NO retienen lugar.
CREATE OR REPLACE FUNCTION public.cupo_disponible(p_evento_id uuid)
RETURNS integer LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_cupo integer; v_usados bigint;
BEGIN
  SELECT cupo_total INTO v_cupo FROM public.eventos WHERE id = p_evento_id AND activo = true;
  IF NOT FOUND THEN RETURN 0; END IF;
  IF v_cupo IS NULL THEN RETURN NULL; END IF;
  SELECT coalesce(sum(cantidad_personas),0) INTO v_usados FROM public.reservas
  WHERE evento_id = p_evento_id AND estado <> 'cancelada'
    AND (estado_pago <> 'pendiente' OR expira_en > now());
  RETURN greatest(0, v_cupo - v_usados);
END;
$$;

-- Serializa los registros por evento para impedir dos reservas simultáneas con sobrecupo.
CREATE OR REPLACE FUNCTION public.registrar_reserva_segura(
  p_evento_id uuid, p_nombre text, p_email text, p_telefono text,
  p_cantidad integer, p_mensaje text DEFAULT NULL
) RETURNS TABLE(folio text, token_consulta text, estado text, estado_pago text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_evento public.eventos%ROWTYPE; v_ocupado bigint; v_id uuid := gen_random_uuid();
v_folio text := 'TEYA-' || upper(substr(replace(v_id::text,'-',''),1,12));
v_token text := replace(pg_catalog.gen_random_uuid()::text,'-','')
             || replace(pg_catalog.gen_random_uuid()::text,'-','');
v_pago text;
BEGIN
  IF p_cantidad IS NULL OR p_cantidad < 1 OR p_cantidad > 20 THEN
    RAISE EXCEPTION 'La cantidad debe estar entre 1 y 20.';
  END IF;
  IF length(trim(coalesce(p_nombre,''))) NOT BETWEEN 2 AND 120
    OR length(trim(coalesce(p_email,''))) NOT BETWEEN 5 AND 200
    OR trim(p_email) !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    OR length(trim(coalesce(p_telefono,''))) NOT BETWEEN 7 AND 25
    OR length(coalesce(p_mensaje,'')) > 500 THEN
    RAISE EXCEPTION 'Verifica los datos de la solicitud.';
  END IF;
  SELECT * INTO v_evento FROM public.eventos
  WHERE id = p_evento_id AND activo = true FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'El evento no está disponible.'; END IF;
  IF coalesce(v_evento.fecha_fin, v_evento.fecha_inicio) <= now() THEN
    RAISE EXCEPTION 'El evento ya ha finalizado.';
  END IF;
  IF v_evento.requiere_pago AND coalesce(v_evento.precio, 0) <= 0 THEN
    RAISE EXCEPTION 'El evento requiere precio válido; contacta a administración.';
  END IF;
  -- Barrera básica contra envío repetitivo; añadir CAPTCHA/rate limiting por IP en producción.
  IF (SELECT count(*) FROM public.reservas WHERE evento_id=p_evento_id
      AND lower(email)=lower(trim(p_email)) AND created_at > now()-interval '1 hour') >= 3 THEN
    RAISE EXCEPTION 'Demasiadas solicitudes para este evento. Vuelve a intentarlo más tarde.';
  END IF;
  IF v_evento.cupo_total IS NOT NULL THEN
    SELECT coalesce(sum(r.cantidad_personas),0) INTO v_ocupado
    FROM public.reservas r WHERE r.evento_id = p_evento_id
      AND r.estado <> 'cancelada'
      AND (r.estado_pago <> 'pendiente' OR r.expira_en > now());
    IF v_ocupado + p_cantidad > v_evento.cupo_total THEN
      RAISE EXCEPTION 'No hay suficientes lugares disponibles.';
    END IF;
  END IF;
  v_pago := CASE WHEN v_evento.requiere_pago THEN 'pendiente' ELSE 'no_requerido' END;
  INSERT INTO public.reservas(
    id, evento_id, nombre, email, telefono, cantidad_personas, mensaje,
    estado, precio_unitario, monto_total, moneda, folio,
    usuario_id, token_consulta, estado_pago, estado_acceso, expira_en
  ) VALUES (
    v_id, p_evento_id, trim(p_nombre), lower(trim(p_email)),trim(p_telefono),p_cantidad,
    nullif(trim(coalesce(p_mensaje,'')),''), 'pendiente',coalesce(v_evento.precio,0),
    p_cantidad * coalesce(v_evento.precio,0),v_evento.moneda,v_folio,
    auth.uid(),v_token,v_pago,'no_emitido',
    CASE WHEN v_pago='pendiente' THEN now()+interval '20 minutes' ELSE NULL END
  );
  RETURN QUERY SELECT v_folio, v_token, 'pendiente'::text, v_pago;
END;
$$;

-- El QR se emite exclusivamente cuando la reserva está confirmada y pagada o sin pago requerido.
CREATE OR REPLACE FUNCTION public.reservas_token_estado()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.estado_pago IS DISTINCT FROM OLD.estado_pago
      AND coalesce(auth.role(),'') <> 'service_role' THEN
      RAISE EXCEPTION 'El estado de pago sólo se modifica desde el servicio de cobro.';
    END IF;
  END IF;
  IF NEW.estado = 'confirmada' THEN
    IF NEW.estado_pago NOT IN ('pagado','no_requerido') THEN
      RAISE EXCEPTION 'No se puede confirmar una reserva sin pago validado.';
    END IF;
    IF NEW.token_qr IS NULL THEN
      NEW.token_qr := substr(
        replace(pg_catalog.gen_random_uuid()::text,'-','')
        || replace(pg_catalog.gen_random_uuid()::text,'-',''),
        1, 48
      );
    END IF;
    IF NEW.estado_acceso = 'no_emitido' THEN NEW.estado_acceso := 'disponible'; END IF;
  ELSIF NEW.estado = 'cancelada' THEN
    NEW.estado_acceso := 'invalidado';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS reservas_validar_emision ON public.reservas;
CREATE TRIGGER reservas_validar_emision BEFORE INSERT OR UPDATE ON public.reservas
FOR EACH ROW EXECUTE FUNCTION public.reservas_token_estado();

CREATE OR REPLACE FUNCTION public.consultar_ticket(p_token text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_result jsonb;
BEGIN
  IF length(coalesce(p_token,'')) <> 64 THEN RETURN NULL; END IF;
  SELECT jsonb_build_object(
    'folio',r.folio,'evento',e.titulo,'fecha',e.fecha_inicio,
    'nombre',r.nombre,'email',r.email,'personas',r.cantidad_personas,
    'estado',r.estado,'estado_pago',r.estado_pago,
    'estado_acceso',r.estado_acceso,'token_qr',r.token_qr,
    'monto_total',r.monto_total,'moneda',r.moneda,
    'expira_en',r.expira_en
  ) INTO v_result FROM public.reservas r
  JOIN public.eventos e ON e.id = r.evento_id WHERE r.token_consulta = p_token;
  RETURN v_result;
END;
$$;

-- Sólo el administrador marca un QR como utilizado. No existe validación pública.
CREATE OR REPLACE FUNCTION public.validar_acceso_qr(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v public.reservas%ROWTYPE; v_evento text;
BEGIN
  IF NOT public.puede_gestionar_contenido() THEN RAISE EXCEPTION 'No autorizado.'; END IF;
  SELECT * INTO v FROM public.reservas WHERE token_qr=p_token FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('valido',false,'motivo','QR desconocido'); END IF;
  IF v.estado <> 'confirmada' OR v.estado_pago NOT IN ('pagado','no_requerido') THEN
    RETURN jsonb_build_object('valido',false,'motivo','Reserva no confirmada');
  END IF;
  IF v.estado_acceso <> 'disponible' THEN
    RETURN jsonb_build_object('valido',false,'motivo','Acceso ya utilizado o invalidado');
  END IF;
  UPDATE public.reservas SET estado_acceso='utilizado', acceso_validado_en=now()
  WHERE id=v.id;
  SELECT titulo INTO v_evento FROM public.eventos WHERE id=v.evento_id;
  RETURN jsonb_build_object('valido',true,'folio',v.folio,'nombre',v.nombre,
    'personas',v.cantidad_personas,'evento',v_evento);
END;
$$;

ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;
-- Reemplazar políticas anteriores de la tabla: evita que una política heredada
-- permita consultar PII o insertar reservas sin validar cupo. Se mantienen
-- los permisos del administrador y las consultas privadas de cada cliente.
DO $limpieza_reservas$
DECLARE p record;
BEGIN
 FOR p IN SELECT policyname FROM pg_policies
          WHERE schemaname='public' AND tablename='reservas'
 LOOP
  EXECUTE format('DROP POLICY IF EXISTS %I ON public.reservas', p.policyname);
 END LOOP;
END;
$limpieza_reservas$;
CREATE POLICY reservas_cliente_lectura ON public.reservas
  FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY reservas_admin_lectura ON public.reservas
  FOR SELECT TO authenticated USING (public.puede_gestionar_contenido());
CREATE POLICY reservas_admin_actualizacion ON public.reservas
  FOR UPDATE TO authenticated USING (public.puede_gestionar_contenido())
  WITH CHECK (public.puede_gestionar_contenido());
-- Las inserciones solamente entran por la función que serializa el cupo.
REVOKE SELECT,INSERT,UPDATE,DELETE ON public.reservas FROM PUBLIC, anon, authenticated;
GRANT SELECT,UPDATE ON public.reservas TO authenticated;

CREATE TABLE IF NOT EXISTS public.pagos_clip (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reserva_id uuid NOT NULL REFERENCES public.reservas(id) ON DELETE RESTRICT,
  proveedor text NOT NULL DEFAULT 'clip',
  solicitud_id text UNIQUE,
  monto numeric(12,2) NOT NULL CHECK(monto >= 0),
  moneda text NOT NULL DEFAULT 'MXN',
  estado text NOT NULL DEFAULT 'creado' CHECK(estado IN ('creado','pendiente','pagado','fallido','cancelado','reembolsado')),
  checkout_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pagos_clip_reserva_idx ON public.pagos_clip(reserva_id);
ALTER TABLE public.pagos_clip ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "pagos_admin_lectura" ON public.pagos_clip;
CREATE POLICY "pagos_admin_lectura" ON public.pagos_clip
  FOR SELECT TO authenticated USING (public.puede_gestionar_contenido());
DROP POLICY IF EXISTS "pagos_cliente_lectura" ON public.pagos_clip;
CREATE POLICY "pagos_cliente_lectura" ON public.pagos_clip
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.reservas r WHERE r.id=reserva_id AND r.usuario_id=auth.uid())
  );
REVOKE INSERT, UPDATE, DELETE ON public.pagos_clip FROM PUBLIC, anon, authenticated;

-- Galería externa de videos / cortos (no depende de Storage de video).
CREATE TABLE IF NOT EXISTS public.recursos_multimedia (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  evento_id uuid REFERENCES public.eventos(id) ON DELETE CASCADE,
  experiencia_id uuid REFERENCES public.experiencias(id) ON DELETE CASCADE,
  titulo text NOT NULL CHECK(length(titulo) BETWEEN 1 AND 180),
  url text NOT NULL CHECK(url ~* '^https://(www\.)?(youtube\.com|youtu\.be|vimeo\.com)/'),
  orden integer NOT NULL DEFAULT 0,
  activo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT recurso_un_padre CHECK ((evento_id IS NOT NULL)::integer + (experiencia_id IS NOT NULL)::integer = 1)
);
ALTER TABLE public.recursos_multimedia ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "media_lectura" ON public.recursos_multimedia;
CREATE POLICY "media_lectura" ON public.recursos_multimedia FOR SELECT TO anon,authenticated USING (activo);
DROP POLICY IF EXISTS "media_admin" ON public.recursos_multimedia;
CREATE POLICY "media_admin" ON public.recursos_multimedia FOR ALL TO authenticated
  USING (public.puede_gestionar_contenido()) WITH CHECK (public.puede_gestionar_contenido());

-- Fichas botánicas separadas de las colecciones.
CREATE TABLE IF NOT EXISTS public.fichas_botanicas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nombre_comun text NOT NULL,
  nombre_cientifico text NOT NULL,
  familia text,
  descripcion text NOT NULL DEFAULT '',
  cuidados text,
  imagen_url text,
  activa boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.fichas_botanicas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "fichas_publicas" ON public.fichas_botanicas;
CREATE POLICY "fichas_publicas" ON public.fichas_botanicas FOR SELECT TO anon,authenticated USING (activa);
DROP POLICY IF EXISTS "fichas_admin" ON public.fichas_botanicas;
CREATE POLICY "fichas_admin" ON public.fichas_botanicas FOR ALL TO authenticated
  USING (public.puede_gestionar_contenido()) WITH CHECK (public.puede_gestionar_contenido());

-- Opiniones moderadas por administración, de clientes autenticados.
CREATE TABLE IF NOT EXISTS public.opiniones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  experiencia_id uuid NOT NULL REFERENCES public.experiencias(id) ON DELETE CASCADE,
  estrellas integer NOT NULL CHECK(estrellas BETWEEN 1 AND 5),
  comentario text NOT NULL CHECK(length(comentario) BETWEEN 15 AND 1500),
  estado text NOT NULL DEFAULT 'pendiente' CHECK(estado IN ('pendiente','aprobada','rechazada')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(usuario_id,experiencia_id)
);
ALTER TABLE public.opiniones ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "opiniones_visibles" ON public.opiniones;
CREATE POLICY "opiniones_visibles" ON public.opiniones FOR SELECT TO anon,authenticated USING (estado='aprobada');
DROP POLICY IF EXISTS "opiniones_propias" ON public.opiniones;
CREATE POLICY "opiniones_propias" ON public.opiniones FOR SELECT TO authenticated USING (usuario_id=auth.uid());
DROP POLICY IF EXISTS "opiniones_crear" ON public.opiniones;
CREATE POLICY "opiniones_crear" ON public.opiniones FOR INSERT TO authenticated
  WITH CHECK (usuario_id=auth.uid() AND estado='pendiente');
DROP POLICY IF EXISTS "opiniones_admin" ON public.opiniones;
CREATE POLICY "opiniones_admin" ON public.opiniones FOR ALL TO authenticated
  USING (public.puede_gestionar_contenido()) WITH CHECK (public.puede_gestionar_contenido());

-- Los gestores pueden editar incluso bloques temporalmente despublicados.
DROP POLICY IF EXISTS "contenido_paginas_admin_ver_todo" ON public.contenido_paginas;
CREATE POLICY "contenido_paginas_admin_ver_todo" ON public.contenido_paginas
 FOR SELECT TO authenticated USING (public.puede_gestionar_contenido());

-- Contenido editable de las demás páginas, respetando el Home ya configurado.
INSERT INTO public.contenido_paginas(pagina,seccion,clave,idioma,etiqueta,titulo,texto,texto_secundario,orden)
VALUES
('eventos','hero','principal','es','AGENDA TEYA','Eventos & experiencias','Descubre actividades, encuentros y momentos especiales para vivir Teya de distintas formas.',NULL,10),
('eventos','regulares','encabezado','es','AGENDA','Próximos eventos','Consulta las actividades disponibles y encuentra la experiencia que deseas vivir.',NULL,20),
('eventos','especiales','encabezado','es','EXPERIENCIAS ESPECIALES','Galas & Noches Especiales','Experiencias especiales que combinan cultura, gastronomía, música y los espacios de Teya.',NULL,30),
('experiencias','hero','principal','es','VIVE TEYA','Experiencias','Descubre distintas formas de conectar con la naturaleza, la cultura, la gastronomía y la historia de Teya.',NULL,10),
('jardin','hero','principal','es','NATURALEZA · CONSERVACIÓN · CONOCIMIENTO','Jardín Botánico de Teya','Un espacio dedicado a conocer, apreciar y conservar la diversidad vegetal que forma parte del entorno natural de Yucatán.',NULL,10),
('jardin','introduccion','principal','es','DESCUBRE EL JARDÍN','Naturaleza viva en el corazón de Teya','El Jardín Botánico de Teya reúne espacios destinados a la conservación, divulgación y apreciación de distintas especies vegetales, integrándose al entorno histórico y cultural de la Hacienda.','A través de sus recorridos y colecciones, los visitantes pueden acercarse a la riqueza natural de la región y descubrir la importancia de su preservación.',20),
('jardin','colecciones','encabezado','es','COLECCIONES BOTÁNICAS','Explora nuestros espacios','Conoce algunas de las colecciones y áreas que forman parte del Jardín Botánico.',NULL,30),
('jardin','qr','encabezado','es','CONOCIMIENTO EN CADA RECORRIDO','Descubre las especies a través de códigos QR','Las fichas botánicas publicadas pueden consultarse desde un código QR durante el recorrido.',NULL,40),
('jardin','conservacion','encabezado','es','NUESTRO COMPROMISO','Conservar para conocer','Cada colección representa una oportunidad para acercar al visitante a la diversidad vegetal y fomentar una relación más consciente con el entorno natural.',NULL,50),
('jardin','cta','principal','es','VISITA TEYA','Vive el Jardín Botánico','Descubre sus colecciones, recorre sus espacios y conecta con la naturaleza de Yucatán.',NULL,60),
('contacto','hero','principal','es','CONTACTO','Visítanos y contáctanos','Encuentra nuestra ubicación, horarios y medios de contacto.',NULL,10)
ON CONFLICT(pagina,seccion,clave,idioma) DO NOTHING;

-- Permisos de API por tabla y función. Los gestores usan RLS.
GRANT SELECT,INSERT,UPDATE ON public.perfiles_usuario TO authenticated;
GRANT SELECT ON public.pagos_clip TO authenticated;
GRANT SELECT ON public.recursos_multimedia,public.fichas_botanicas,public.opiniones TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.recursos_multimedia,public.fichas_botanicas TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.opiniones TO authenticated;
GRANT SELECT ON public.reservas TO authenticated;
GRANT EXECUTE ON FUNCTION public.cupo_disponible(uuid), public.registrar_reserva_segura(uuid,text,text,text,integer,text),
  public.consultar_ticket(text) TO anon, authenticated;
REVOKE ALL ON FUNCTION public.validar_acceso_qr(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.validar_acceso_qr(text) TO authenticated;
-- Confirmación atómica autorizada EXCLUSIVAMENTE por la función server-side.
CREATE OR REPLACE FUNCTION public.confirmar_pago_clip(
 p_solicitud_id text, p_monto numeric, p_moneda text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_pago public.pagos_clip%ROWTYPE; v_reserva public.reservas%ROWTYPE;
BEGIN
 IF coalesce(auth.role(),'') <> 'service_role' THEN RAISE EXCEPTION 'Operación de servicio restringida.'; END IF;
 SELECT * INTO v_pago FROM public.pagos_clip WHERE solicitud_id=p_solicitud_id FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('confirmado',false,'motivo','Solicitud no encontrada'); END IF;
 SELECT * INTO v_reserva FROM public.reservas WHERE id=v_pago.reserva_id FOR UPDATE;
 IF v_pago.monto <> p_monto OR v_pago.moneda <> p_moneda
    OR v_reserva.monto_total <> p_monto OR v_reserva.moneda <> p_moneda THEN
   RETURN jsonb_build_object('confirmado',false,'motivo','Diferencia en monto/moneda');
 END IF;
 IF v_pago.estado='pagado' THEN RETURN jsonb_build_object('confirmado',true,'repetido',true); END IF;
 IF v_reserva.estado='cancelada' OR v_reserva.expira_en <= now() THEN
   UPDATE public.pagos_clip SET estado='pagado',updated_at=now() WHERE id=v_pago.id;
   RETURN jsonb_build_object('confirmado',false,'motivo','Pago fuera de plazo: requiere revisión y posible devolución');
 END IF;
 UPDATE public.pagos_clip SET estado='pagado',updated_at=now() WHERE id=v_pago.id;
 UPDATE public.reservas SET estado_pago='pagado',estado='confirmada' WHERE id=v_reserva.id;
 RETURN jsonb_build_object('confirmado',true,'folio',v_reserva.folio);
END;
$$;
REVOKE ALL ON FUNCTION public.confirmar_pago_clip(text,numeric,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.confirmar_pago_clip(text,numeric,text) TO service_role;
CREATE UNIQUE INDEX IF NOT EXISTS pagos_clip_reserva_activa_unica ON public.pagos_clip(reserva_id)
 WHERE estado IN ('creado','pendiente');
COMMIT;
