-- =============================================================
-- JARDÍN BOTÁNICO DE TEYA
-- Módulo de contenido administrable por página
-- Ejecutar una sola vez en Supabase SQL Editor.
-- =============================================================

create extension if not exists pgcrypto;


create table if not exists public.contenido_paginas (
  id uuid primary key default gen_random_uuid(),
  pagina text not null,
  seccion text not null,
  clave text not null default 'principal',
  idioma text not null default 'es',
  etiqueta text,
  titulo text,
  subtitulo text,
  texto text,
  texto_secundario text,
  imagen_url text,
  texto_boton text,
  ruta_boton text,
  texto_boton_secundario text,
  ruta_boton_secundario text,
  orden integer not null default 0,
  activo boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint contenido_paginas_idioma_check
    check (idioma in ('es', 'en')),

  constraint contenido_paginas_identidad_unique
    unique (pagina, seccion, clave, idioma)
);


create index if not exists contenido_paginas_publico_idx
  on public.contenido_paginas (pagina, idioma, activo, orden);


alter table public.contenido_paginas
  enable row level security;


-- Lectura pública únicamente de contenido publicado.
drop policy if exists "contenido_paginas_lectura_publica"
  on public.contenido_paginas;

create policy "contenido_paginas_lectura_publica"
  on public.contenido_paginas
  for select
  to anon, authenticated
  using (activo = true);


-- Gestión para usuarios administrativos autorizados.
-- Se reutiliza la función ya existente del proyecto.
drop policy if exists "contenido_paginas_admin_insert"
  on public.contenido_paginas;

create policy "contenido_paginas_admin_insert"
  on public.contenido_paginas
  for insert
  to authenticated
  with check (public.puede_gestionar_contenido());


drop policy if exists "contenido_paginas_admin_update"
  on public.contenido_paginas;

create policy "contenido_paginas_admin_update"
  on public.contenido_paginas
  for update
  to authenticated
  using (public.puede_gestionar_contenido())
  with check (public.puede_gestionar_contenido());


drop policy if exists "contenido_paginas_admin_delete"
  on public.contenido_paginas;

create policy "contenido_paginas_admin_delete"
  on public.contenido_paginas
  for delete
  to authenticated
  using (public.puede_gestionar_contenido());


-- Mantener updated_at automáticamente con la función existente.
drop trigger if exists contenido_paginas_set_updated_at
  on public.contenido_paginas;

create trigger contenido_paginas_set_updated_at
before update on public.contenido_paginas
for each row
execute function public.actualizar_updated_at();


-- =============================================================
-- CONTENIDO INICIAL DEL HOME
-- ON CONFLICT DO NOTHING evita sobrescribir cambios si el script
-- se ejecuta nuevamente.
-- =============================================================

insert into public.contenido_paginas (
  pagina,
  seccion,
  clave,
  idioma,
  etiqueta,
  titulo,
  subtitulo,
  texto,
  texto_secundario,
  imagen_url,
  texto_boton,
  ruta_boton,
  texto_boton_secundario,
  ruta_boton_secundario,
  orden,
  activo,
  metadata
)
values
(
  'home',
  'hero',
  'principal',
  'es',
  'Santuario Natural & Cultural',
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  'Ver eventos',
  '/eventos',
  10,
  true,
  '{}'::jsonb
),
(
  'home',
  'introduccion',
  'principal',
  'es',
  'NATURALEZA & CONSERVACIÓN',
  'Descubre el Jardín Botánico de Teya',
  null,
  'Un espacio dedicado a la apreciación de la naturaleza, el conocimiento botánico y la conservación de especies, integrado al entorno histórico de Hacienda Teya.',
  'Recorre sus espacios, conoce sus colecciones y descubre la diversidad vegetal que forma parte de este santuario.',
  'assets/J.jpg',
  'Conocer más sobre el jardín',
  '/jardin',
  null,
  null,
  20,
  true,
  '{}'::jsonb
),
(
  'home',
  'experiencias',
  'encabezado',
  'es',
  'VIVE TEYA',
  'Experiencias',
  null,
  'Descubre distintas formas de conectar con la naturaleza, la cultura y la tradición de Teya.',
  null,
  null,
  'Ver todas las experiencias',
  '/experiencias',
  null,
  null,
  30,
  true,
  '{}'::jsonb
),
(
  'home',
  'eventos',
  'encabezado',
  'es',
  'AGENDA TEYA',
  'Próximos eventos',
  null,
  null,
  null,
  null,
  'Ver agenda completa',
  '/eventos',
  null,
  null,
  40,
  true,
  jsonb_build_object(
    'etiqueta_tarjeta', 'Próximo evento',
    'texto_sin_eventos', 'No hay próximos eventos destacados en este momento.'
  )
),
(
  'home',
  'visitanos',
  'principal',
  'es',
  'VISÍTANOS',
  'Conoce Teya',
  null,
  null,
  null,
  null,
  'Cómo llegar',
  null,
  'Contacto',
  '/contacto',
  50,
  true,
  '{}'::jsonb
)
on conflict (pagina, seccion, clave, idioma)
do nothing;


-- Verificación rápida.
select
  pagina,
  seccion,
  clave,
  idioma,
  titulo,
  activo,
  orden
from public.contenido_paginas
where pagina = 'home'
order by orden;
