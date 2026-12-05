-- Teya v13.6.1 | Simplificación de solicitudes escolares a tres estados.
-- Ejecutar después de las migraciones v13 y v13.3.
-- Mantiene documentos, notas, folios y decisiones definitivas existentes.
-- El trigger protector se desactiva SÓLO dentro de esta transacción,
-- para la conversión histórica. Se reactiva ANTES de confirmar los cambios.
BEGIN;

DO $$
BEGIN
  IF to_regclass('public.solicitudes_escolares') IS NULL THEN
    RAISE EXCEPTION 'Falta public.solicitudes_escolares. Ejecuta primero la migración v13.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.solicitudes_escolares'::regclass
      AND tgname = 'solicitudes_escolares_proteger'
      AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'No se encontró el trigger solicitudes_escolares_proteger. Revisa la migración base.';
  END IF;
END $$;

-- No desactivar RLS ni eliminar la función de seguridad.
-- ALTER TABLE mantiene un bloqueo hasta COMMIT, por lo que otras sesiones
-- no pueden aprovechar la suspensión temporal del trigger.
ALTER TABLE public.solicitudes_escolares
  DISABLE TRIGGER solicitudes_escolares_proteger;

-- Sólo se migran estados intermedios; se respetan aprobadas/rechazadas.
UPDATE public.solicitudes_escolares
SET estado = 'pendiente'
WHERE estado IN ('en_revision', 'informacion_adicional');

ALTER TABLE public.solicitudes_escolares
  ENABLE TRIGGER solicitudes_escolares_proteger;

ALTER TABLE public.solicitudes_escolares
  DROP CONSTRAINT IF EXISTS solicitudes_escolares_estado_check;
ALTER TABLE public.solicitudes_escolares
  DROP CONSTRAINT IF EXISTS solicitudes_escolares_estado_tres_valores_check;
ALTER TABLE public.solicitudes_escolares
  ADD CONSTRAINT solicitudes_escolares_estado_tres_valores_check
  CHECK (estado IN ('pendiente', 'aprobada', 'rechazada'));

COMMIT;
