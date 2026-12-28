-- Base de datos de las cuentas y las páginas de los negocios (tiendas y restaurantes).
--
-- Cómo instalarlo: en supabase.com abre tu proyecto > SQL Editor > New query,
-- pega este archivo completo y toca Run. Se puede correr otra vez sin perder datos.
--
-- Cómo funciona:
--   * Cada negocio solo ve y edita sus páginas. Nadie escribe directo en las tablas:
--     todo pasa por las funciones de abajo, que revisan quién es y qué puede hacer.
--   * Lo que el negocio edita es un borrador. El público solo ve la versión publicada.
--   * Solo un administrador (tú) publica una página nueva, le pone plan y dirección, o la pausa.
--   * Con plan Pedidos, Firma o Max, el negocio publica sus propios cambios desde su panel.

-- ---------------------------------------------------------------- Tablas

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  creado timestamptz not null default now()
);

create table if not exists public.paginas (
  id uuid primary key,
  dueno uuid not null references auth.users (id) on delete cascade,
  borrador jsonb not null,
  publicado jsonb,
  menu_editado boolean not null default false,
  paso smallint not null default 0,
  version integer not null default 1,
  estado text not null default 'borrador' check (estado in ('borrador', 'enviado', 'publicado', 'pausado')),
  pendiente boolean not null default false,
  plan text check (plan in ('Presencia', 'Reservas', 'Pedidos', 'Firma', 'Max')),
  direccion text unique check (direccion ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  dominio text unique check (dominio ~ '^[a-z0-9.-]{4,80}$'),
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  publicado_en timestamptz
);

-- Si la tabla ya existía, se le agregan los planes nuevos.
alter table public.paginas drop constraint if exists paginas_plan_check;
alter table public.paginas add constraint paginas_plan_check check (plan in ('Presencia', 'Reservas', 'Pedidos', 'Firma', 'Max'));

create index if not exists paginas_dueno on public.paginas (dueno);

alter table public.admins enable row level security;
alter table public.paginas enable row level security;

revoke all on public.admins from public, anon, authenticated;
revoke all on public.paginas from public, anon, authenticated;
grant select on public.paginas to authenticated;

-- ---------------------------------------------------------------- Permisos

create or replace function public.es_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins a where a.user_id = (select auth.uid())) $$;

drop policy if exists "cada quien ve sus paginas" on public.paginas;
create policy "cada quien ve sus paginas" on public.paginas
  for select to authenticated
  using (dueno = (select auth.uid()));

-- ---------------------------------------------------------------- Lo que hace el negocio

-- Guarda el borrador. Crea la página si no existe. Si alguien la cambió desde otro
-- dispositivo (la versión no coincide), avisa con "conflicto" en vez de borrar esos cambios.
create or replace function public.guardar_pagina(
  p_id uuid, p_datos jsonb, p_version integer default null, p_paso integer default 0, p_menu_editado boolean default false
) returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  yo uuid := auth.uid();
  f public.paginas;
begin
  if yo is null then raise exception 'sin_sesion'; end if;
  if p_id is null or p_datos is null or jsonb_typeof(p_datos) <> 'object'
     or coalesce(p_datos ->> 'plantilla', '') not in ('lino', 'lona', 'seda', 'titanio', 'silicio', 'ceniza', 'bruma', 'chispa') then
    raise exception 'datos_invalidos';
  end if;
  -- Alcanza para una tienda de unos 1,000 productos con su ficha; las fotos van aparte.
  if octet_length(p_datos::text) > 900000 then raise exception 'pagina_muy_grande'; end if;
  if position('data:image' in p_datos::text) > 0 then raise exception 'fotos_sin_subir'; end if;

  select * into f from public.paginas where id = p_id for update;
  if not found then
    if (select count(*) from public.paginas where dueno = yo) >= 10 and not public.es_admin() then
      raise exception 'limite_paginas';
    end if;
    insert into public.paginas (id, dueno, borrador, paso, menu_editado)
    values (p_id, yo, p_datos, least(greatest(coalesce(p_paso, 0), 0), 9), coalesce(p_menu_editado, false))
    returning * into f;
  else
    if f.dueno <> yo and not public.es_admin() then raise exception 'sin_permiso'; end if;
    if p_version is not null and p_version <> f.version then raise exception 'conflicto'; end if;
    update public.paginas set
      borrador = p_datos,
      paso = least(greatest(coalesce(p_paso, 0), 0), 9),
      menu_editado = coalesce(p_menu_editado, false),
      version = f.version + 1,
      actualizado = now()
    where id = p_id returning * into f;
  end if;
  return jsonb_build_object('id', f.id, 'version', f.version, 'estado', f.estado, 'plan', f.plan,
    'direccion', f.direccion, 'pendiente', f.pendiente, 'actualizado', f.actualizado);
end $$;

-- "Quiero publicarla" o "publiquen mis cambios": le avisa al administrador en su panel.
create or replace function public.pedir_publicacion(p_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.paginas set
    pendiente = true,
    estado = case when estado = 'borrador' then 'enviado' else estado end
  where id = p_id and dueno = auth.uid() and estado <> 'pausado';
  if not found then raise exception 'sin_permiso'; end if;
end $$;

-- Pasa el borrador a la página pública.
create or replace function public.publicar_cambios(p_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare f public.paginas;
begin
  select * into f from public.paginas where id = p_id for update;
  if not found then raise exception 'sin_permiso'; end if;
  if not public.es_admin() then
    if auth.uid() is null or f.dueno <> auth.uid() then raise exception 'sin_permiso'; end if;
    if f.estado <> 'publicado' or coalesce(f.plan, '') not in ('Pedidos', 'Firma', 'Max') then raise exception 'plan_sin_panel'; end if;
  end if;
  if f.direccion is null then raise exception 'falta_direccion'; end if;
  update public.paginas set publicado = borrador, pendiente = false, publicado_en = now() where id = p_id;
end $$;

-- El negocio puede borrar lo que no se ha publicado; un administrador, cualquiera.
create or replace function public.borrar_pagina(p_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.paginas
  where id = p_id and (public.es_admin() or (dueno = auth.uid() and estado in ('borrador', 'enviado')));
  if not found then raise exception 'sin_permiso'; end if;
end $$;

-- ---------------------------------------------------------------- Lo que hace el administrador

create or replace function public.admin_paginas()
returns table (
  id uuid, correo text, borrador jsonb, menu_editado boolean, cambios boolean, version integer, estado text, pendiente boolean, plan text,
  direccion text, dominio text, creado timestamptz, actualizado timestamptz, publicado_en timestamptz
) language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.es_admin() then raise exception 'sin_permiso'; end if;
  return query
    select p.id, u.email::text, p.borrador, p.menu_editado, p.publicado is distinct from p.borrador, p.version, p.estado, p.pendiente,
      p.plan, p.direccion, p.dominio, p.creado, p.actualizado, p.publicado_en
    from public.paginas p join auth.users u on u.id = p.dueno
    order by p.pendiente desc, p.actualizado desc;
end $$;

-- Cambia plan, dirección, dominio y estado. Al publicar por primera vez, copia el borrador.
create or replace function public.admin_pagina(p_id uuid, p_estado text, p_plan text, p_direccion text, p_dominio text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  dir text := nullif(lower(trim(p_direccion)), '');
  dom text := nullif(lower(trim(p_dominio)), '');
begin
  if not public.es_admin() then raise exception 'sin_permiso'; end if;
  if p_estado = 'publicado' and (dir is null or p_plan is null) then raise exception 'falta_direccion'; end if;
  update public.paginas p set
    estado = p_estado, plan = p_plan, direccion = dir, dominio = dom,
    publicado = case when p_estado = 'publicado' and p.publicado is null then p.borrador else p.publicado end,
    publicado_en = case when p_estado = 'publicado' and p.publicado is null then now() else p.publicado_en end,
    pendiente = case when p_estado = 'publicado' and p.publicado is null then false else p.pendiente end
  where p.id = p_id;
  if not found then raise exception 'sin_permiso'; end if;
exception
  when unique_violation then raise exception 'direccion_ocupada';
  when check_violation then raise exception 'direccion_invalida';
end $$;

-- ---------------------------------------------------------------- Lo que ve el público

-- La página publicada, por su dirección ("lafonda") o por su dominio ("lafonda.gt").
create or replace function public.ver_pagina(p_direccion text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select p.publicado from public.paginas p
  where p.estado = 'publicado' and (p.direccion = lower(p_direccion) or p.dominio = lower(p_direccion))
  limit 1
$$;

-- El borrador, solo para quien tenga su enlace de vista previa (lleva un código imposible de adivinar).
create or replace function public.ver_borrador(p_id uuid)
returns jsonb language sql stable security definer set search_path = ''
as $$ select p.borrador from public.paginas p where p.id = p_id $$;

-- ---------------------------------------------------------------- Fotos

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.puede_subir_foto()
returns boolean language sql stable security definer set search_path = ''
as $$
  select (select count(*) from storage.objects o
    where o.bucket_id = 'fotos' and (storage.foldername(o.name))[1] = (select auth.uid())::text) < 1000
$$;

drop policy if exists "maitre sube sus fotos" on storage.objects;
create policy "maitre sube sus fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text and public.puede_subir_foto());

drop policy if exists "maitre ve sus fotos" on storage.objects;
create policy "maitre ve sus fotos" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "maitre borra sus fotos" on storage.objects;
create policy "maitre borra sus fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------- Quién puede llamar cada función

revoke execute on function
  public.es_admin(), public.puede_subir_foto(),
  public.guardar_pagina(uuid, jsonb, integer, integer, boolean), public.pedir_publicacion(uuid),
  public.publicar_cambios(uuid), public.borrar_pagina(uuid), public.admin_paginas(),
  public.admin_pagina(uuid, text, text, text, text), public.ver_pagina(text), public.ver_borrador(uuid)
from public, anon, authenticated;

grant execute on function
  public.es_admin(), public.puede_subir_foto(),
  public.guardar_pagina(uuid, jsonb, integer, integer, boolean), public.pedir_publicacion(uuid),
  public.publicar_cambios(uuid), public.borrar_pagina(uuid), public.admin_paginas(),
  public.admin_pagina(uuid, text, text, text, text)
to authenticated;

grant execute on function public.ver_pagina(text), public.ver_borrador(uuid) to anon, authenticated;

notify pgrst, 'reload schema';
