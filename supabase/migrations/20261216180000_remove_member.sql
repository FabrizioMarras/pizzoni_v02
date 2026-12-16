-- Remove a member from the group without losing their history.

-- 1. True only for people who are currently members.
create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_member = true);
$$;

revoke execute on function public.is_active_member() from public, anon;
grant execute on function public.is_active_member() to authenticated;

-- 2. Group data is for members only. Until now the app's pages were blocked for
-- non-members, but the database accepted any logged-in Google account.
-- Restrictive policies are added on top of the existing ones. `profiles` and
-- `invites` are left out because the login flow needs them before membership.
do $$
declare
  t text;
begin
  foreach t in array array[
    'pizzerias', 'visits', 'visit_attendees', 'reviews', 'photos', 'visit_notes',
    'agenda_polls', 'agenda_poll_date_options', 'agenda_poll_date_votes', 'feedback'
  ]
  loop
    execute format('drop policy if exists "members_only" on public.%I', t);
    execute format(
      'create policy "members_only" on public.%I as restrictive for all to authenticated using ((select public.is_active_member())) with check ((select public.is_active_member()))',
      t
    );
  end loop;
end
$$;

-- 3. Nobody can give themselves access or admin rights.
-- The admin policy had `with check (true)`. Postgres accepts an update when ANY
-- permissive policy's check passes, so that `true` also applied to people
-- updating their own profile, and cancelled the limits of the policy below.
drop policy if exists "profiles_admin_update_all" on public.profiles;
create policy "profiles_admin_update_all" on public.profiles
  for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- Own profile: admin rights never change, and membership starts only with an
-- invite. The exception is the very first user of an empty group (bootstrap).
drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and (
      not exists (select 1 from public.profiles p where p.is_member = true)
      or (
        is_admin = (select p.is_admin from public.profiles p where p.id = auth.uid())
        and (
          is_member = false
          or (select p.is_member from public.profiles p where p.id = auth.uid())
          or exists (
            select 1 from public.invites i
            where lower(i.email) = lower(coalesce((auth.jwt() ->> 'email'), ''))
          )
        )
      )
    )
  );

-- 4. Admins remove a member. The profile row stays, so past reviews, photos,
-- notes and attendance are kept, and a new invite brings the person back.
create or replace function public.remove_member(p_profile_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile_email text;
begin
  if not exists (
    select 1 from public.profiles p where p.id = v_uid and p.is_admin = true and p.is_member = true
  ) then
    raise exception 'not_allowed';
  end if;

  if p_profile_id = v_uid then
    raise exception 'cannot_remove_self';
  end if;

  update public.profiles
  set is_member = false, is_admin = false, updated_at = timezone('utc'::text, now())
  where id = p_profile_id and is_member = true
  returning email into v_profile_email;

  if not found then
    raise exception 'member_not_found';
  end if;

  -- The invite must go too, otherwise the next login would restore access.
  delete from public.invites i
  where lower(i.email) = lower(coalesce(v_profile_email, ''))
     or lower(i.email) = (select lower(u.email) from auth.users u where u.id = p_profile_id);

  -- Out of the open poll and of events that have not happened yet.
  delete from public.agenda_poll_date_votes av
  using public.agenda_polls ap
  where ap.id = av.poll_id and ap.status = 'open' and av.user_id = p_profile_id;

  delete from public.visit_attendees va
  using public.visits v
  where v.id = va.visit_id
    and va.user_id = p_profile_id
    and coalesce(v.scheduled_at > now(), v.date >= current_date);
end;
$$;

revoke execute on function public.remove_member(uuid) from public, anon;
grant execute on function public.remove_member(uuid) to authenticated;

notify pgrst, 'reload schema';
