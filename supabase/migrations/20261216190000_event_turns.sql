-- Turns for creating events: each month one member chooses the next pizza night.
-- Until an admin saves an order for the first time, anyone can create a poll.

create table if not exists public.event_turn_settings (
  id boolean primary key default true check (id),
  start_month date not null check (extract(day from start_month) = 1)
);

create table if not exists public.event_turn_order (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  position integer not null
);

-- Readable by members. No write policies: changes go through the RPC below.
alter table public.event_turn_settings enable row level security;
alter table public.event_turn_order enable row level security;

drop policy if exists "event_turn_settings_select_member" on public.event_turn_settings;
create policy "event_turn_settings_select_member" on public.event_turn_settings
  for select to authenticated using ((select public.is_active_member()));
drop policy if exists "event_turn_order_select_member" on public.event_turn_order;
create policy "event_turn_order_select_member" on public.event_turn_order
  for select to authenticated using ((select public.is_active_member()));

create or replace function public.event_turn_current_month()
returns date
language sql
stable
set search_path = public
as $$
  select date_trunc('month', now() at time zone 'Europe/Amsterdam')::date;
$$;

-- Upcoming turns, one row per month: the order starts at `start_month`, moves
-- one person a month and starts over at the end. No rows when turns are off.
create or replace function public.event_turn_schedule(p_months integer)
returns table (month date, user_id uuid)
language sql
stable
set search_path = public
as $$
  with settings as (
    select s.start_month, greatest(s.start_month, public.event_turn_current_month()) as first_month
    from public.event_turn_settings s
  ),
  members as (
    select o.user_id, row_number() over (order by o.position) - 1 as idx, count(*) over () as total
    from public.event_turn_order o
  ),
  months as (
    select
      (s.first_month + make_interval(months => g))::date as month,
      ((extract(year from s.first_month) - extract(year from s.start_month)) * 12
        + extract(month from s.first_month) - extract(month from s.start_month))::bigint + g as step
    from settings s, generate_series(0, least(greatest(p_months, 1), 60) - 1) as g
  )
  select m.month, mb.user_id
  from months m
  join members mb on mb.idx = mod(m.step, mb.total)
  order by m.month;
$$;

create or replace function public.can_create_event_poll()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
    or coalesce(
      (
        select t.user_id = auth.uid()
        from public.event_turn_schedule(1) t
        where t.month = public.event_turn_current_month()
      ),
      true
    );
$$;

drop policy if exists "agenda_polls_insert_turn" on public.agenda_polls;
create policy "agenda_polls_insert_turn" on public.agenda_polls
  as restrictive for insert to authenticated
  with check ((select public.can_create_event_poll()));

-- Saves the order. The first member gets the current
-- month, or next month the first time. An empty list turns the feature off.
create or replace function public.save_event_turns(p_user_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_start date;
begin
  if not exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true and p.is_member = true
  ) then
    raise exception 'not_allowed';
  end if;

  if coalesce(cardinality(p_user_ids), 0) = 0 then
    delete from public.event_turn_order where user_id is not null;
    delete from public.event_turn_settings where id;
    return;
  end if;

  -- Every current member exactly once.
  if cardinality(p_user_ids) <> (select count(*) from public.profiles where is_member = true)
    or (
      select count(distinct p.id) from public.profiles p
      where p.is_member = true and p.id = any (p_user_ids)
    ) <> cardinality(p_user_ids)
  then
    raise exception 'members_changed';
  end if;

  select greatest(s.start_month, public.event_turn_current_month()) into v_start from public.event_turn_settings s;
  v_start := coalesce(v_start, (public.event_turn_current_month() + interval '1 month')::date);

  insert into public.event_turn_settings (id, start_month) values (true, v_start)
  on conflict (id) do update set start_month = excluded.start_month;

  delete from public.event_turn_order where user_id is not null;
  insert into public.event_turn_order (user_id, position)
  select u.user_id, u.ord - 1 from unnest(p_user_ids) with ordinality as u(user_id, ord);
end;
$$;

-- New members join at the end, removed members drop out. The list is first
-- rotated to start from the current month, so nobody else's turn moves back.
create or replace function public.sync_event_turns_with_membership()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_start date;
  v_first date;
  v_total integer;
  v_shift integer;
begin
  select s.start_month into v_start from public.event_turn_settings s for update;
  if not found then
    return new;
  end if;

  v_first := greatest(v_start, public.event_turn_current_month());
  select count(*) into v_total from public.event_turn_order;

  if v_total > 0 and v_first > v_start then
    v_shift := mod(
      ((extract(year from v_first) - extract(year from v_start)) * 12
        + extract(month from v_first) - extract(month from v_start))::integer,
      v_total
    );
    update public.event_turn_order o
    set position = mod(r.idx - v_shift + v_total, v_total)
    from (
      select user_id, (row_number() over (order by position) - 1)::integer as idx from public.event_turn_order
    ) r
    where r.user_id = o.user_id;
    update public.event_turn_settings set start_month = v_first where id;
  end if;

  if new.is_member then
    insert into public.event_turn_order (user_id, position)
    select new.id, coalesce(max(position) + 1, 0) from public.event_turn_order
    on conflict (user_id) do nothing;
  else
    delete from public.event_turn_order where user_id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_sync_event_turns on public.profiles;
create trigger profiles_sync_event_turns
  after update of is_member on public.profiles
  for each row
  when (old.is_member is distinct from new.is_member)
  execute function public.sync_event_turns_with_membership();

revoke execute on function public.event_turn_schedule(integer) from public, anon;
revoke execute on function public.can_create_event_poll() from public, anon;
revoke execute on function public.save_event_turns(uuid[]) from public, anon;
revoke execute on function public.sync_event_turns_with_membership() from public, anon, authenticated;
grant execute on function public.event_turn_current_month() to authenticated;
grant execute on function public.event_turn_schedule(integer) to authenticated;
grant execute on function public.can_create_event_poll() to authenticated;
grant execute on function public.save_event_turns(uuid[]) to authenticated;

notify pgrst, 'reload schema';
