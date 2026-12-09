-- Ejecutar DESPUÉS de crear la cuenta en Authentication > Users.
-- Esta cuenta administrará el blog. Su contraseña no se guarda en este archivo.
do $$
declare account_id uuid;
begin
  select id into account_id from auth.users where lower(email)='punkiesycerebro@gmail.com';
  if account_id is null then
    raise exception 'Primero crea la cuenta punkiesycerebro@gmail.com en Authentication > Users';
  end if;
  insert into public.blog_profiles(id,display_name,role,active)
  values(account_id,'Punkies y Cerebro','admin',true)
  on conflict(id) do update set role='admin',active=true;
end; $$;

select display_name,role,active from public.blog_profiles
where id=(select id from auth.users where lower(email)='punkiesycerebro@gmail.com');
