-- AvtoLog: shema + pravila dostopa na ravni vrstic (RLS)
-- Zaženi v Supabase → SQL Editor.

create table vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 50),
  fuel_type text not null check (fuel_type in ('bencin','dizel','plin','hibrid')),
  avg_consumption numeric not null check (avg_consumption between 1 and 30),
  created_at timestamptz not null default now()
);

create table trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  start_time timestamptz not null,
  end_time timestamptz,
  distance_km numeric not null check (distance_km > 0 and distance_km < 3000),
  duration_min numeric,
  avg_speed numeric,
  purpose text not null default 'drugo' check (purpose in ('služba','šola','prosti čas','drugo')),
  start_label text,
  end_label text,
  source text not null check (source in ('gps','manual')),
  created_at timestamptz not null default now()
);

create table trip_points (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  trip_id uuid not null references trips(id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  recorded_at timestamptz not null,
  speed double precision
);

create table fuel_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  liters numeric not null check (liters > 0 and liters < 500),
  price_per_liter numeric not null check (price_per_liter > 0 and price_per_liter < 20),
  date date not null
);

create table goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  month date not null,
  target_km numeric not null check (target_km > 0),
  unique (user_id, month)
);

create index on trips (user_id, start_time desc);
create index on trip_points (trip_id);
create index on fuel_logs (user_id, date);

-- RLS: uporabnik vidi in spreminja samo svoje vrstice
do $$
declare t text;
begin
  foreach t in array array['vehicles','trips','trip_points','fuel_logs','goals'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "own_rows" on %I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

-- Izbris celotnega računa (kaskadno odstrani vse podatke)
create or replace function delete_my_account() returns void
language sql security definer set search_path = public, auth as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function delete_my_account() from public, anon;
grant execute on function delete_my_account() to authenticated;
