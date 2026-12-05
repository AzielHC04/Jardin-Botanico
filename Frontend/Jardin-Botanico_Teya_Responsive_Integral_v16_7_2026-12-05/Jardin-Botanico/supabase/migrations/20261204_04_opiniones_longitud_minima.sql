-- Teya: permitir reseñas breves, como en el formulario público (mín. 5).
-- Conservar el máximo anterior de 1500 en BD para no invalidar registros existentes;
-- la interfaz pública sigue limitando las nuevas opiniones a 1000 caracteres.
-- No modifica moderación, RLS, ni unicidad (usuario_id, experiencia_id).
BEGIN;

ALTER TABLE public.opiniones
  DROP CONSTRAINT IF EXISTS opiniones_comentario_check;

ALTER TABLE public.opiniones
  ADD CONSTRAINT opiniones_comentario_check
  CHECK (char_length(comentario) BETWEEN 5 AND 1500);

COMMIT;
