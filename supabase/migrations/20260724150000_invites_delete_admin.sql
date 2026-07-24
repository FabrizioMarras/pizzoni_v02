-- Permette agli admin di rimuovere un invito ancora pendente (mai accettato)
-- dalla pagina Profilo. Nessuna policy di delete esisteva finora su invites.

drop policy if exists "invites_delete_admin" on public.invites;
create policy "invites_delete_admin" on public.invites
  for delete
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );
