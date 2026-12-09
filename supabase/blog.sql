-- Blog de Jimmy Jazz. Ejecutar en Supabase > SQL Editor con la cuenta propietaria.
-- No contiene claves secretas ni contraseñas. No inserta publicaciones de ejemplo.
begin;

create table if not exists public.blog_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  role text not null default 'author' check (role in ('author','admin')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.blog_profiles(id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{2,199}$'),
  title text not null check (char_length(btrim(title)) between 1 and 180),
  excerpt text not null default '' check (char_length(excerpt) <= 360),
  body text not null default '' check (char_length(body) <= 100000),
  category text not null default 'Reflexiones' check (char_length(btrim(category)) between 1 and 80),
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array' and jsonb_array_length(images) <= 8),
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
create index if not exists blog_posts_public_date on public.blog_posts (published_at desc, id) where status='published';
create index if not exists blog_posts_author on public.blog_posts (author_id, updated_at desc);
alter table public.blog_profiles enable row level security;
alter table public.blog_posts enable row level security;

create or replace function public.blog_is_admin() returns boolean
language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.blog_profiles where id=(select auth.uid()) and active and role='admin'); $$;
create or replace function public.blog_can_write() returns boolean
language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.blog_profiles where id=(select auth.uid()) and active); $$;
revoke all on function public.blog_is_admin(), public.blog_can_write() from public, anon, authenticated;
grant execute on function public.blog_is_admin(), public.blog_can_write() to authenticated;

grant usage on schema public to anon, authenticated;
revoke all on public.blog_profiles, public.blog_posts from public, anon, authenticated;
grant select, insert, update on public.blog_profiles to authenticated;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

drop policy if exists blog_profiles_read on public.blog_profiles;
create policy blog_profiles_read on public.blog_profiles for select to authenticated
using (id=(select auth.uid()) or (select public.blog_is_admin()));
drop policy if exists blog_profiles_insert on public.blog_profiles;
create policy blog_profiles_insert on public.blog_profiles for insert to authenticated
with check ((select public.blog_is_admin()));
drop policy if exists blog_profiles_update on public.blog_profiles;
create policy blog_profiles_update on public.blog_profiles for update to authenticated
using ((select public.blog_is_admin())) with check ((select public.blog_is_admin()));

drop policy if exists blog_posts_public on public.blog_posts;
create policy blog_posts_public on public.blog_posts for select to anon, authenticated using (status='published');
drop policy if exists blog_posts_private on public.blog_posts;
create policy blog_posts_private on public.blog_posts for select to authenticated
using ((author_id=(select auth.uid()) and (select public.blog_can_write())) or (select public.blog_is_admin()));
drop policy if exists blog_posts_insert on public.blog_posts;
create policy blog_posts_insert on public.blog_posts for insert to authenticated
with check (author_id=(select auth.uid()) and (select public.blog_can_write()));
drop policy if exists blog_posts_update on public.blog_posts;
create policy blog_posts_update on public.blog_posts for update to authenticated
using ((author_id=(select auth.uid()) and (select public.blog_can_write())) or (select public.blog_is_admin()))
with check ((author_id=(select auth.uid()) and (select public.blog_can_write())) or (select public.blog_is_admin()));
drop policy if exists blog_posts_delete on public.blog_posts;
create policy blog_posts_delete on public.blog_posts for delete to authenticated
using ((author_id=(select auth.uid()) and (select public.blog_can_write())) or (select public.blog_is_admin()));

create or replace function public.blog_post_dates() returns trigger
language plpgsql set search_path=public as $$
begin
  if tg_op='INSERT' then
    new.created_at := now();
    new.published_at := case when new.status='published' then now() else null end;
  else
    if new.author_id is distinct from old.author_id then
      raise exception 'No se puede cambiar el autor de una publicación';
    end if;
    new.slug := old.slug;
    new.created_at := old.created_at;
    new.published_at := coalesce(old.published_at,case when new.status='published' then now() else null end);
  end if;
  if new.status='published' and btrim(new.body)='' then
    raise exception 'Añade el texto antes de publicar';
  end if;
  new.updated_at := now();
  return new;
end; $$;
revoke all on function public.blog_post_dates() from public, anon, authenticated;
drop trigger if exists blog_post_dates on public.blog_posts;
create trigger blog_post_dates before insert or update on public.blog_posts
for each row execute function public.blog_post_dates();

-- Salidas públicas limitadas a publicaciones publicadas y nombres de autor.
-- No devuelve perfiles privados, correos, roles ni borradores.
drop function if exists public.blog_catalog(text,uuid,text,integer,integer);
create or replace function public.blog_catalog(
  p_search text default '', p_author uuid default null,
  p_category text default '', p_year integer default null, p_page integer default 1, p_month integer default null
) returns jsonb language sql stable security definer set search_path=public as $$
with published as (
  select p.*, a.display_name as author_name
  from public.blog_posts p join public.blog_profiles a on a.id=p.author_id
  where p.status='published'
), filtered as (
  select * from published
  where (coalesce(p_search,'')='' or strpos(lower(title || ' ' || excerpt || ' ' || body),lower(left(p_search,120)))>0)
    and (p_author is null or author_id=p_author)
    and (coalesce(p_category,'')='' or category=p_category)
    and (p_year is null or extract(year from published_at at time zone 'America/Bogota')=p_year)
    and (p_month is null or extract(month from published_at at time zone 'America/Bogota')=p_month)
), paged as (
  select id,slug,title,excerpt,left(body,480) as preview,category,images,author_name,published_at,updated_at
  from filtered order by published_at desc,id desc
  limit 9 offset (greatest(coalesce(p_page,1),1)::bigint-1)*9
)
select jsonb_build_object(
  'posts',coalesce((select jsonb_agg(to_jsonb(paged) order by published_at desc,id desc) from paged),'[]'::jsonb),
  'total',(select count(*) from filtered),
  'authors',coalesce((select jsonb_agg(x order by name) from (select distinct author_id as id,author_name as name from published) x),'[]'::jsonb),
  'categories',coalesce((select jsonb_agg(category order by category) from (select distinct category from published) x),'[]'::jsonb),
  'months',coalesce((select jsonb_agg(to_jsonb(x) order by year desc,month) from (select extract(year from published_at at time zone 'America/Bogota')::int as year,extract(month from published_at at time zone 'America/Bogota')::int as month,count(*) as total from published group by 1,2) x),'[]'::jsonb),
  'years',coalesce((select jsonb_agg(y order by y desc) from (select distinct extract(year from published_at at time zone 'America/Bogota')::int as y from published) x),'[]'::jsonb)
); $$;

create or replace function public.blog_article(p_slug text) returns jsonb
language sql stable security definer set search_path=public as $$
select jsonb_build_object('id',p.id,'slug',p.slug,'title',p.title,'excerpt',p.excerpt,
  'body',p.body,'category',p.category,'images',p.images,'author_name',a.display_name,
  'published_at',p.published_at,'updated_at',p.updated_at)
from public.blog_posts p join public.blog_profiles a on a.id=p.author_id
where p.status='published' and p.slug=p_slug limit 1;
$$;
revoke all on function public.blog_catalog(text,uuid,text,integer,integer,integer), public.blog_article(text) from public, anon, authenticated;
grant execute on function public.blog_catalog(text,uuid,text,integer,integer,integer), public.blog_article(text) to anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('blog-images','blog-images',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=8388608,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists blog_images_insert on storage.objects;
create policy blog_images_insert on storage.objects for insert to authenticated
with check (bucket_id='blog-images' and (storage.foldername(name))[1]=(select auth.uid())::text and (select public.blog_can_write()));
drop policy if exists blog_images_delete on storage.objects;
create policy blog_images_delete on storage.objects for delete to authenticated
using (bucket_id='blog-images' and (((storage.foldername(name))[1]=(select auth.uid())::text and (select public.blog_can_write())) or (select public.blog_is_admin())));
drop policy if exists blog_images_select on storage.objects;
create policy blog_images_select on storage.objects for select to authenticated
using (bucket_id='blog-images' and (((storage.foldername(name))[1]=(select auth.uid())::text and (select public.blog_can_write())) or (select public.blog_is_admin())));
-- Categorías compartidas; las publicaciones existentes conservan su categoría.
create table if not exists public.blog_categories (
  name text primary key check (name=btrim(name) and char_length(name) between 1 and 80),
  created_by uuid references public.blog_profiles(id) on delete set null default auth.uid()
);
insert into public.blog_categories(name,created_by)
values ('Reflexiones',null),('Cuentos',null),('Textos',null),('Historias',null)
on conflict(name) do nothing;
insert into public.blog_categories(name,created_by)
select distinct category,null::uuid from public.blog_posts
on conflict(name) do nothing;
alter table public.blog_categories enable row level security;
revoke all on public.blog_categories from public,anon,authenticated;
grant select,insert,delete on public.blog_categories to authenticated;
drop policy if exists blog_categories_read on public.blog_categories;
create policy blog_categories_read on public.blog_categories for select to authenticated
using ((select public.blog_can_write()));
drop policy if exists blog_categories_insert on public.blog_categories;
create policy blog_categories_insert on public.blog_categories for insert to authenticated
with check (created_by=(select auth.uid()) and (select public.blog_can_write()));
drop policy if exists blog_categories_delete on public.blog_categories;
create policy blog_categories_delete on public.blog_categories for delete to authenticated
using ((select public.blog_is_admin()) or (created_by=(select auth.uid()) and (select public.blog_can_write())));
alter table public.blog_posts alter column category drop default;
do $$
begin
  if not exists (select 1 from pg_constraint where conname='blog_posts_category_fkey' and conrelid='public.blog_posts'::regclass) then
    alter table public.blog_posts add constraint blog_posts_category_fkey
      foreign key(category) references public.blog_categories(name) on delete restrict on update cascade;
  end if;
end; $$;


commit;
