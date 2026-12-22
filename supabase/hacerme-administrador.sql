-- Corre esto UNA vez, después de crear tu cuenta en la página (Entrar > Crear cuenta).
-- Cambia el correo por el tuyo y toca Run. Si dice "1 row", ya eres administrador.

insert into public.admins (user_id)
select id from auth.users where email = 'TU-CORREO@ejemplo.com'
on conflict do nothing
returning user_id;
