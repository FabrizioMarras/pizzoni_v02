-- Only members listed as attendees of an event can vote on it.
-- Existing reviews are not changed or deleted: the rule applies to new votes
-- and to edits. Reading and deleting one's own review work as before.

drop policy if exists "reviews_insert_self" on public.reviews;
create policy "reviews_insert_self" on public.reviews
  for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.visit_attendees va
      where va.visit_id = reviews.visit_id
        and va.user_id = auth.uid()
    )
  );

drop policy if exists "reviews_update_self" on public.reviews;
create policy "reviews_update_self" on public.reviews
  for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.visit_attendees va
      where va.visit_id = reviews.visit_id
        and va.user_id = auth.uid()
    )
  );
