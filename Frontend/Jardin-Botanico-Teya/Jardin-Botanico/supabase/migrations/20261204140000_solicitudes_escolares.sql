-- Teya v13 · Solicitudes escolares privadas. Ejecutar en Supabase antes de utilizar el módulo.
create table if not exists public.solicitudes_escolares (
  id uuid primary key default gen_random_uuid(),
  folio text generated always as ('ESC-' || upper(left(replace(id::text, '-', ''), 10))) stored unique,
  usuario_id uuid not null references auth.users(id) on delete restrict,
  institucion text not null check (length(btrim(institucion)) between 2 and 160),
  responsable text not null check (length(btrim(responsable)) between 2 and 120),
  email text not null check (length(email) between 5 and 160),
  telefono text not null check (length(btrim(telefono)) between 6 and 30),
  nivel_educativo text not null check (nivel_educativo in ('Preescolar','Primaria','Secundaria','Bachillerato','Universidad','Otro')),
  visitantes integer not null check (visitantes between 1 and 1000),
  fecha_preferida date not null,
  paquete text not null check (paquete in ('visita-botanica','experiencia-educativa','por_definir')),
  mensaje text check (length(mensaje) <= 1500),
  documento_path text,
  estado text not null default 'pendiente' check (estado in ('pendiente','en_revision','informacion_adicional','aprobada','rechazada')),
  nota_admin text check (length(nota_admin) <= 1500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint documento_usuario_ruta check (documento_path is null or documento_path like usuario_id::text || '/' || id::text || '/solicitud.%')
);
create index if not exists solicitudes_escolares_estado_idx on public.solicitudes_escolares (estado,created_at desc);
create index if not exists solicitudes_escolares_usuario_idx on public.solicitudes_escolares (usuario_id,created_at desc);

-- La función se ejecuta con permisos elevados para evitar depender de acceso a perfiles_admin en RLS.
create or replace function public.es_admin_escolar() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.perfiles_admin where id = (select auth.uid()) and rol = 'admin' and activo = true)
$$;
revoke all on function public.es_admin_escolar() from public;
grant execute on function public.es_admin_escolar() to authenticated;

alter table public.solicitudes_escolares enable row level security;
drop policy if exists escolar_crear_propia on public.solicitudes_escolares;
create policy escolar_crear_propia on public.solicitudes_escolares for insert to authenticated
  with check (usuario_id = (select auth.uid()) and estado = 'pendiente' and nota_admin is null);
drop policy if exists escolar_leer_propia_admin on public.solicitudes_escolares;
create policy escolar_leer_propia_admin on public.solicitudes_escolares for select to authenticated
  using (usuario_id = (select auth.uid()) or public.es_admin_escolar());
drop policy if exists escolar_actualizar_admin on public.solicitudes_escolares;
create policy escolar_actualizar_admin on public.solicitudes_escolares for update to authenticated
  using (public.es_admin_escolar()) with check (public.es_admin_escolar());
grant select,insert,update on public.solicitudes_escolares to authenticated;

-- Evita que insert/update intente suplantar la identidad, cambiar estado, folio o fecha.
create or replace function public.proteger_solicitud_escolar() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if TG_OP = 'INSERT' then
    if new.usuario_id is distinct from auth.uid() then
      raise exception 'El autor no coincide con la sesión';
    end if;
    new.estado := 'pendiente'; new.nota_admin := null;
  elsif TG_OP = 'UPDATE' then
    if not public.es_admin_escolar() then raise exception 'Solo un administrador puede actualizar solicitudes'; end if;
    new.id := old.id; new.usuario_id := old.usuario_id; new.documento_path := old.documento_path;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists solicitudes_escolares_proteger on public.solicitudes_escolares;
create trigger solicitudes_escolares_proteger before insert or update on public.solicitudes_escolares
for each row execute function public.proteger_solicitud_escolar();

-- El bucket es privado. El límite y los MIME son adicionales a la validación de interfaz.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('solicitudes-escolares','solicitudes-escolares',false,5242880,ARRAY['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public=false,file_size_limit=5242880,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists escolar_archivo_subir on storage.objects;
create policy escolar_archivo_subir on storage.objects for insert to authenticated
with check (bucket_id='solicitudes-escolares' and (storage.foldername(name))[1] = (select auth.uid())::text
  and array_length(storage.foldername(name),1)=2 and storage.filename(name) in ('solicitud.pdf','solicitud.docx'));
drop policy if exists escolar_archivo_leer on storage.objects;
create policy escolar_archivo_leer on storage.objects for select to authenticated
using (bucket_id='solicitudes-escolares' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.es_admin_escolar()));
drop policy if exists escolar_archivo_borrar on storage.objects;
create policy escolar_archivo_borrar on storage.objects for delete to authenticated
using (bucket_id='solicitudes-escolares' and (storage.foldername(name))[1] = (select auth.uid())::text);
