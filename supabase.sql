-- Ejecuta este script completo en el SQL Editor de Supabase (Project > SQL Editor > New query).

-- 1) Tabla de pegatinas
create table if not exists public.stickers (
  id uuid primary key default gen_random_uuid(),
  lat float8 not null,
  lng float8 not null,
  photo_url text not null,
  created_at timestamptz not null default now()
);

alter table public.stickers enable row level security;

-- Cualquiera (rol anon) puede leer todas las pegatinas
create policy "stickers_select_anon"
  on public.stickers
  for select
  to anon
  using (true);

-- Cualquiera (rol anon) puede insertar pegatinas nuevas
create policy "stickers_insert_anon"
  on public.stickers
  for insert
  to anon
  with check (true);

-- No se crean políticas de UPDATE ni DELETE: por defecto quedan bloqueadas para el cliente.


-- 2) Bucket de Storage para las fotos
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

-- Cualquiera puede leer objetos del bucket "photos"
create policy "photos_select_anon"
  on storage.objects
  for select
  to anon
  using (bucket_id = 'photos');

-- Cualquiera puede subir objetos al bucket "photos"
create policy "photos_insert_anon"
  on storage.objects
  for insert
  to anon
  with check (bucket_id = 'photos');

-- No se crean políticas de UPDATE ni DELETE sobre el bucket: por defecto quedan bloqueadas para el cliente.
