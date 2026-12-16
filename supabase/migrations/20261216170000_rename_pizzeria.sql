-- Rename a pizzeria. Allowed to admins, to whoever added the pizzeria, and to
-- whoever created an event (or owns the open poll) at that pizzeria.
-- Polls store their own copy of the name, and finalize_agenda_poll looks the
-- pizzeria up by name + city, so the open poll is renamed together with it.

create or replace function public.rename_pizzeria(p_pizzeria_id uuid, p_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := trim(coalesce(p_name, ''));
  v_pizzeria public.pizzerias%rowtype;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if v_name = '' then
    raise exception 'name_required';
  end if;

  select * into v_pizzeria from public.pizzerias where id = p_pizzeria_id for update;
  if not found then
    raise exception 'pizzeria_not_found';
  end if;

  if not (
    coalesce(v_pizzeria.created_by = v_uid, false)
    or exists (select 1 from public.profiles p where p.id = v_uid and p.is_admin = true)
    or exists (select 1 from public.visits v where v.pizzeria_id = v_pizzeria.id and v.created_by = v_uid)
    or exists (
      select 1 from public.agenda_polls ap
      where ap.status = 'open'
        and ap.owner_id = v_uid
        and lower(ap.pizzeria_name) = lower(v_pizzeria.name)
        and lower(ap.city) = lower(v_pizzeria.city)
    )
  ) then
    raise exception 'not_allowed';
  end if;

  update public.agenda_polls
  set pizzeria_name = v_name
  where status = 'open'
    and lower(pizzeria_name) = lower(v_pizzeria.name)
    and lower(city) = lower(v_pizzeria.city);

  update public.pizzerias set name = v_name where id = v_pizzeria.id;
end;
$$;

revoke execute on function public.rename_pizzeria(uuid, text) from public, anon;
grant execute on function public.rename_pizzeria(uuid, text) to authenticated;
