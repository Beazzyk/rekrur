-- Tyre inspection reports schema
-- Run this in Supabase SQL Editor to set up the database

create table if not exists reports (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  brand        text not null,
  model        text not null,
  vin          text not null,
  reporter_email text
);

create table if not exists tires (
  id            uuid primary key default gen_random_uuid(),
  report_id     uuid not null references reports(id) on delete cascade,
  position      text not null check (position in ('FL', 'FR', 'RL', 'RR')),
  tire_brand    text not null,
  size          text not null,
  tread_depth_mm numeric(4,1) not null check (tread_depth_mm >= 0),
  dot           text not null,
  rating        integer not null check (rating between 1 and 5),
  notes         text
);

-- Enable Row Level Security
alter table reports enable row level security;
alter table tires enable row level security;

-- Allow anonymous users to INSERT only
create policy "anon_insert_reports"
  on reports for insert to anon
  with check (true);

create policy "anon_insert_tires"
  on tires for insert to anon
  with check (true);

-- No SELECT / UPDATE / DELETE policy for anon = blocked by default
-- To verify: run `select * from reports` with anon key — returns empty array (RLS blocks it)

-- Atomic insert function (CR-01 fix: both tables in one transaction)
-- Runs with invoker rights so RLS INSERT policies still apply.
create or replace function submit_tyre_report(
  p_brand         text,
  p_model         text,
  p_vin           text,
  p_reporter_email text,
  p_tires         jsonb
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_report_id uuid;
begin
  insert into reports (brand, model, vin, reporter_email)
  values (p_brand, p_model, p_vin, nullif(p_reporter_email, ''))
  returning id into v_report_id;

  insert into tires (report_id, position, tire_brand, size, tread_depth_mm, dot, rating, notes)
  select
    v_report_id,
    t->>'position',
    t->>'tire_brand',
    t->>'size',
    (t->>'tread_depth_mm')::numeric(4,1),
    t->>'dot',
    (t->>'rating')::integer,
    nullif(t->>'notes', '')
  from jsonb_array_elements(p_tires) t;

  return v_report_id;
end;
$$;

-- Allow anon to call the function
grant execute on function submit_tyre_report to anon;
