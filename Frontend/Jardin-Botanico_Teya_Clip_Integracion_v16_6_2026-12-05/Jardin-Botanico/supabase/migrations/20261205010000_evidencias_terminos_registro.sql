-- Teya | Evidencia mínima de aceptación de Términos en registro
-- Ejecutar en Supabase SQL Editor después de revisar la versión publicada.
-- No registra IP ni datos sensibles; una aceptación NO sustituye un aviso de privacidad válido.
BEGIN;
CREATE TABLE IF NOT EXISTS public.aceptaciones_legales (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  documento text NOT NULL CHECK (documento = 'terminos'),
  version_documento text NOT NULL,
  aceptado_en timestamptz NOT NULL DEFAULT now(),
  fuente text NOT NULL DEFAULT 'registro_cuenta',
  UNIQUE(usuario_id, documento, version_documento)
);
ALTER TABLE public.aceptaciones_legales ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aceptaciones_legales FROM PUBLIC, anon, authenticated;
-- Sin políticas de INSERT/UPDATE/DELETE para el visitante.
CREATE OR REPLACE FUNCTION public.registrar_aceptacion_terminos_al_crear_usuario()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE ver text;
BEGIN
  IF NEW.raw_user_meta_data ->> 'acepta_terminos' = 'true' THEN
    ver := NEW.raw_user_meta_data ->> 'version_terminos';
    IF ver = 'base-2026-12-04' THEN
      INSERT INTO public.aceptaciones_legales(usuario_id,documento,version_documento,fuente)
      VALUES(NEW.id,'terminos',ver,'registro_cuenta')
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.registrar_aceptacion_terminos_al_crear_usuario() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS teya_registrar_terminos ON auth.users;
CREATE TRIGGER teya_registrar_terminos
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.registrar_aceptacion_terminos_al_crear_usuario();
COMMIT;
