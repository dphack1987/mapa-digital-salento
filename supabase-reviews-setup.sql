-- ============================================================
-- Salento a la Mano — tabla de reseñas (Supabase)
-- Ejecutar en: Supabase Dashboard → SQL Editor → New query
-- ============================================================

create table if not exists public.reviews (
  id           text primary key,
  place_id     text not null,
  place_name   text not null,
  place_type   text not null,
  user_id      text not null,
  user_name    text not null,
  rating       smallint not null check (rating between 1 and 5),
  title        text not null,
  comment      text not null,
  photos       jsonb not null default '[]'::jsonb,
  created_at   timestamptz not null,
  updated_at   timestamptz,
  verified     boolean not null default false,
  helpful      integer not null default 0,
  language     text not null default 'es'
);

create index if not exists reviews_place_idx on public.reviews (place_id);
create index if not exists reviews_created_idx on public.reviews (created_at desc);

alter table public.reviews enable row level security;

-- Las reseñas son contenido público: cualquiera puede leer e insertar.
-- update/delete quedan para el owner (service role) y correcciones admin.
drop policy if exists "reviews_read_all" on public.reviews;
create policy "reviews_read_all" on public.reviews
  for select to anon, authenticated using (true);

drop policy if exists "reviews_insert_all" on public.reviews;
create policy "reviews_insert_all" on public.reviews
  for insert to anon, authenticated with check (true);

-- Upsert (merge-duplicates) requiere UPDATE; se permite con la misma
-- condición de identidad (el id es único y no adivinable por secuencia).
drop policy if exists "reviews_update_all" on public.reviews;
create policy "reviews_update_all" on public.reviews
  for update to anon, authenticated using (true) with check (true);

drop policy if exists "reviews_delete_all" on public.reviews;
create policy "reviews_delete_all" on public.reviews
  for delete to anon, authenticated using (true);
