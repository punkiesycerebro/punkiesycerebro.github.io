-- Comprobaciones de permisos. Ejecutar como propietario en Supabase SQL Editor.
-- No crea usuarios, publicaciones ni imágenes. Ajusta permisos explícitos por rol.
grant usage on schema public to anon, authenticated;
revoke all on function public.blog_is_admin(), public.blog_can_write() from public, anon, authenticated;
grant execute on function public.blog_is_admin(), public.blog_can_write() to authenticated;
revoke all on function public.blog_post_dates() from public, anon, authenticated;
do $$
begin
  if not (select relrowsecurity from pg_class where oid='public.blog_profiles'::regclass)
     or not (select relrowsecurity from pg_class where oid='public.blog_posts'::regclass) then
    raise exception 'Falta activar RLS';
  end if;
  if has_table_privilege('anon','public.blog_profiles','SELECT')
     or has_table_privilege('anon','public.blog_posts','INSERT')
     or has_table_privilege('anon','public.blog_posts','UPDATE')
     or has_table_privilege('anon','public.blog_posts','DELETE') then
    raise exception 'Hay permisos públicos que no deben existir';
  end if;
  if has_function_privilege('anon','public.blog_is_admin()','EXECUTE') then
    raise exception 'La función de administración no debe ser pública';
  end if;
  if not has_function_privilege('anon','public.blog_catalog(text,uuid,text,integer,integer,integer)','EXECUTE') then
    raise exception 'Falta habilitar la lectura del blog público';
  end if;
end; $$;
select 'Permisos básicos correctos' as resultado;
select tablename,policyname,roles,cmd
from pg_policies where schemaname='public' and tablename in ('blog_profiles','blog_posts','blog_categories')
order by tablename,policyname;
