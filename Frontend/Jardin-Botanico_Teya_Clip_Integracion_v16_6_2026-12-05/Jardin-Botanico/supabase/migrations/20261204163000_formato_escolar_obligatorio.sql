-- v13.3: el documento firmado es el requisito central.
-- Ejecutar DESPUÉS de 20261204140000_solicitudes_escolares.sql.
-- Conserva las solicitudes anteriores y permite editar sus estados, aun si no tienen archivo.

alter table public.solicitudes_escolares
  alter column responsable drop not null,
  alter column telefono drop not null,
  alter column nivel_educativo drop not null,
  alter column visitantes drop not null,
  alter column fecha_preferida drop not null;

-- Verifica los INSERT en el servidor; las solicitudes históricas se conservan intactas.
create or replace function public.validar_formato_escolar_nuevo() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.documento_path is null or btrim(new.documento_path) = '' then
    raise exception 'Es obligatorio adjuntar el formato de visita escolar firmado';
  end if;
  if new.paquete not in ('visita-botanica','experiencia-educativa') then
    raise exception 'Selecciona un paquete escolar válido';
  end if;
  return new;
end;
$$;

drop trigger if exists solicitudes_escolares_formato_obligatorio on public.solicitudes_escolares;
create trigger solicitudes_escolares_formato_obligatorio
before insert on public.solicitudes_escolares
for each row execute function public.validar_formato_escolar_nuevo();
