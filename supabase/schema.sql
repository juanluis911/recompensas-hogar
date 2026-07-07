-- =========================================================
-- Recompensas Hogar — esquema de base de datos (Supabase/Postgres)
-- =========================================================
-- Ejecuta este archivo completo en: Supabase Dashboard > SQL Editor > New query
--
-- NOTA DE SEGURIDAD (léela):
-- Este esquema usa un modelo de seguridad LIGERO, pensado para una familia
-- de confianza, no para un producto multi-usuario público. El PIN evita
-- registros accidentales/confusiones entre integrantes, pero no es una
-- barrera criptográfica fuerte a nivel de fila (no usamos Supabase Auth
-- por simplicidad). La tabla family_members SÍ está bloqueada (no se puede
-- leer el pin_hash desde el cliente), pero task_catalog / task_logs /
-- weekly_settlements son de lectura y escritura abiertas para el anon key,
-- confiando en que solo la familia tiene la URL de la app.
-- Si más adelante quieres subir el nivel de seguridad, la recomendación es
-- migrar a Supabase Auth (una cuenta por integrante) y políticas RLS
-- basadas en auth.uid().

create extension if not exists pgcrypto;

-- ---------------------------------------------------------
-- 1. family_members
-- ---------------------------------------------------------
create table if not exists family_members (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  rol text not null check (rol in ('admin', 'miembro')),
  pin_hash text not null,
  avatar_color text not null default '#6B5CA5',
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

alter table family_members enable row level security;
-- Sin políticas de select/insert/update para anon/authenticated:
-- la tabla queda cerrada por defecto. Solo se accede vía la vista pública
-- (sin pin_hash) y vía la función login_member (security definer).

create or replace view family_members_public as
  select id, nombre, rol, avatar_color, activo
  from family_members
  where activo = true;

grant select on family_members_public to anon, authenticated;

-- Función de login: recibe el id del integrante + el PIN en texto plano,
-- compara contra el hash guardado y regresa los datos si coincide.
create or replace function login_member(p_member_id uuid, p_pin text)
returns table(id uuid, nombre text, rol text, avatar_color text)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
    select fm.id, fm.nombre, fm.rol, fm.avatar_color
    from family_members fm
    where fm.id = p_member_id
      and fm.activo = true
      and fm.pin_hash = crypt(p_pin, fm.pin_hash);
end;
$$;

grant execute on function login_member(uuid, text) to anon, authenticated;

-- ---------------------------------------------------------
-- 2. task_catalog
-- ---------------------------------------------------------
create table if not exists task_catalog (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  precio numeric(10,2) not null check (precio >= 0),
  requiere_area boolean not null default false,
  opciones_area jsonb not null default '[]'::jsonb,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

alter table task_catalog enable row level security;

create policy "task_catalog_select_all"
  on task_catalog for select
  to anon, authenticated
  using (true);

create policy "task_catalog_write_all"
  on task_catalog for insert
  to anon, authenticated
  with check (true);

create policy "task_catalog_update_all"
  on task_catalog for update
  to anon, authenticated
  using (true);

create policy "task_catalog_delete_all"
  on task_catalog for delete
  to anon, authenticated
  using (true);

-- ---------------------------------------------------------
-- 3. task_logs
-- ---------------------------------------------------------
create table if not exists task_logs (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid not null references family_members(id) on delete cascade,
  task_catalog_id uuid not null references task_catalog(id) on delete restrict,
  area text,
  fecha_realizada date not null default current_date,
  precio_aplicado numeric(10,2) not null,
  foto_evidencia_url text,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada')),
  comentario_admin text,
  creado_en timestamptz not null default now()
);

alter table task_logs enable row level security;

create policy "task_logs_select_all"
  on task_logs for select
  to anon, authenticated
  using (true);

create policy "task_logs_insert_all"
  on task_logs for insert
  to anon, authenticated
  with check (true);

create policy "task_logs_update_all"
  on task_logs for update
  to anon, authenticated
  using (true);

create policy "task_logs_delete_pending_only"
  on task_logs for delete
  to anon, authenticated
  using (estado = 'pendiente');

-- ---------------------------------------------------------
-- 4. weekly_settlements
-- ---------------------------------------------------------
create table if not exists weekly_settlements (
  id uuid primary key default gen_random_uuid(),
  semana_inicio date not null,
  semana_fin date not null,
  family_member_id uuid not null references family_members(id) on delete cascade,
  total_calculado numeric(10,2) not null default 0,
  estado text not null default 'abierta' check (estado in ('abierta', 'pagada')),
  pagado_en timestamptz,
  creado_en timestamptz not null default now(),
  unique (semana_inicio, family_member_id)
);

alter table weekly_settlements enable row level security;

create policy "weekly_settlements_select_all"
  on weekly_settlements for select
  to anon, authenticated
  using (true);

create policy "weekly_settlements_write_all"
  on weekly_settlements for insert
  to anon, authenticated
  with check (true);

create policy "weekly_settlements_update_all"
  on weekly_settlements for update
  to anon, authenticated
  using (true);

-- ---------------------------------------------------------
-- 5. Seed: catálogo inicial de tareas
-- ---------------------------------------------------------
insert into task_catalog (nombre, precio, requiere_area, opciones_area) values
  ('Lavar trastes', 15, false, '[]'),
  ('Lavar ropa', 20, false, '[]'),
  ('Barrer', 10, true, '["Cocina","Sala","Patio","Recámaras","Pasillo"]'),
  ('Trapear', 15, true, '["Cocina","Sala","Patio","Recámaras","Pasillo"]'),
  ('Lavar baño', 20, true, '["Baño principal","Baño visitas"]'),
  ('Sacar la basura', 10, false, '[]'),
  ('Abrir el portón', 5, false, '[]'),
  ('Doblar ropa', 10, false, '[]'),
  ('Tender ropa', 10, false, '[]'),
  ('Levantar ropa del tendedero', 5, false, '[]'),
  ('Limpiar cuarto', 15, true, '["Mamá y papá","Hija 12","Hija 17"]'),
  ('Guardar trastes', 10, false, '[]'),
  ('Acomodar despensa', 15, false, '[]'),
  ('Hacer la cama', 5, true, '["Mamá y papá","Hija 12","Hija 17"]'),
  ('Regar plantas', 10, false, '[]'),
  ('Lavar el carro', 30, false, '[]'),
  ('Separar basura reciclable', 10, false, '[]'),
  ('Poner la mesa', 5, false, '[]'),
  ('Levantar la mesa', 5, false, '[]'),
  ('Planchar ropa', 20, false, '[]'),
  ('Alimentar mascota', 10, false, '[]'),
  ('Limpiar ventanas', 20, true, '["Sala","Recámaras","Cocina"]'),
  ('Organizar juguetes/librero', 10, false, '[]'),
  ('Ayudar a preparar la comida', 20, false, '[]')
on conflict do nothing;

-- ---------------------------------------------------------
-- 6. Seed: integrantes de ejemplo (CAMBIA los nombres y PINs)
-- ---------------------------------------------------------
-- Genera el hash de cada PIN con crypt('1234', gen_salt('bf'))
insert into family_members (nombre, rol, pin_hash, avatar_color) values
  ('Papá', 'admin', crypt('0000', gen_salt('bf')), '#22303C'),
  ('Mamá', 'miembro', crypt('1111', gen_salt('bf')), '#6B5CA5'),
  ('Hija 12', 'miembro', crypt('2222', gen_salt('bf')), '#E3707A'),
  ('Hija 17', 'miembro', crypt('3333', gen_salt('bf')), '#3D8FB0')
on conflict (nombre) do nothing;
