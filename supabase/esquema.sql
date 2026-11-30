-- Banqueo JorG · Fase 5: tabla de progreso y reglas de acceso.
-- Pegar completo en Supabase → SQL Editor → New query → Run. Se puede volver a ejecutar sin problema.
--
-- Cada estudiante tiene una sola fila con todo su progreso (datos) y un número de revisión (rev) que
-- la app usa para no pisar los cambios de otro dispositivo. Las reglas (Row Level Security) hacen que
-- cada persona solo pueda leer y cambiar su propia fila, aunque la clave pública esté en la app.

create table if not exists public.progreso (
  user_id uuid primary key references auth.users (id) on delete cascade,
  datos jsonb not null,
  rev integer not null default 1 check (rev > 0),
  actualizado timestamptz not null default now()
);

-- Tope de tamaño por estudiante (2 MB), para que nadie llene la base de datos.
alter table public.progreso drop constraint if exists progreso_tamano;
alter table public.progreso add constraint progreso_tamano check (pg_column_size(datos) < 2000000);

-- Solo las personas con sesión iniciada pueden usar la tabla, y solo su propia fila.
alter table public.progreso enable row level security;
revoke all on public.progreso from anon;
grant select, insert, update on public.progreso to authenticated;

drop policy if exists "progreso: leer el propio" on public.progreso;
create policy "progreso: leer el propio" on public.progreso
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "progreso: crear el propio" on public.progreso;
create policy "progreso: crear el propio" on public.progreso
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "progreso: cambiar el propio" on public.progreso;
create policy "progreso: cambiar el propio" on public.progreso
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Hora de la última actualización (la pone la base de datos, no la app).
create or replace function public.progreso_actualizado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado := now();
  return new;
end;
$$;

drop trigger if exists progreso_actualizado on public.progreso;
create trigger progreso_actualizado
  before update on public.progreso
  for each row execute function public.progreso_actualizado();

-- "Borrar mi cuenta" (Ajustes → Tu cuenta): borra a la persona que lo pide; su progreso se borra solo
-- por la cascada. Nadie puede borrar a otra persona.
create or replace function public.borrar_mi_cuenta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Hace falta iniciar sesión';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.borrar_mi_cuenta() from public, anon;
grant execute on function public.borrar_mi_cuenta() to authenticated;
