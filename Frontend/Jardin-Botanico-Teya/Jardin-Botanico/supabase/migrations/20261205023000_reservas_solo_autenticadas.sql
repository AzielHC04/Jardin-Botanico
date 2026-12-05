-- Teya v16.3 | Se requiere inicio de sesión para crear reservas.
-- Ejecutar una sola vez DESPUÉS de 20261118_02_plataforma_integral.sql.
-- Mantiene intactos cupo, pagos, QR, anti-spam y las reservas existentes.
BEGIN;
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
  IF (SELECT auth.uid()) IS NULL OR (SELECT auth.role()) <> 'authenticated' THEN
    RAISE EXCEPTION 'Debes iniciar sesión para realizar una reserva.' USING ERRCODE = '42501';
  END IF;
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

-- Las funciones SECURITY DEFINER pueden heredar EXECUTE para PUBLIC;
-- revocamos explícitamente el acceso anónimo.
REVOKE ALL ON FUNCTION public.registrar_reserva_segura(uuid,text,text,text,integer,text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.registrar_reserva_segura(uuid,text,text,text,integer,text) FROM anon;
GRANT EXECUTE ON FUNCTION public.registrar_reserva_segura(uuid,text,text,text,integer,text) TO authenticated;
COMMIT;
