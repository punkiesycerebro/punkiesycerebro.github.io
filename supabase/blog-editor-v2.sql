-- Blog de Jimmy Jazz: vista previa y categorías obligatorias.
-- Ejecutar en Supabase SQL Editor. No borra publicaciones, imágenes ni cuentas.
begin;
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

revoke all on function public.blog_catalog(text,uuid,text,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.blog_catalog(text,uuid,text,integer,integer,integer) to anon,authenticated;
commit;
select name as categoria from public.blog_categories order by name;
