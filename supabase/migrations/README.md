# Supabase Cloud Migration Workflow (No CLI)

This project uses SQL migration files stored in `supabase/migrations/`.

## How to apply migrations in Supabase Cloud

1. Open Supabase Dashboard -> SQL Editor.
2. Run migration files in timestamp order when they apply to your environment.
3. Keep each file committed in git.

## Current files

- `20260422190500_init.sql`: full baseline schema for a brand-new database.
- `20260422191500_existing_db_security_sync.sql`: safe sync for existing databases (RLS/policies/trigger).
- `20260422194000_membership_and_invites.sql`: invite-only membership/admin model.
- `20260422201500_magic_link_invite_gate.sql`: legacy RPC gate for magic-link request flow.
- `20260422213000_agenda_poll_first.sql`: agenda v2 (poll-first) tables/RLS/finalization RPC.
- `20260422221000_drop_legacy_planner_tables.sql`: drops legacy planner tables.
- `20260422224000_visit_attendees_admin_management.sql`: admin attendee add/remove policies.
- `20260423182000_pizzerias_google_metadata.sql`: Google Places metadata on `pizzerias`.
- `20260424102000_visits_scheduled_at_and_admin_update.sql`: event datetime (`scheduled_at`) + admin visit update policy.
- `20260424113000_pizza_of_night_single_tag.sql`: single "foto della serata" per event + assignment RPC.
- `20260424130000_visit_notes_multi_user.sql`: multi-note event model (one author per note) with RLS.
- `20260424134500_reviews_allow_half_points.sql`: allows decimal review scores (e.g. `8.5`).
- `20260424141000_pizzerias_custom_image.sql`: optional manual cover image URL for pizzerias.
- `20260424144000_set_pizza_of_night_sync_pizzeria_cover.sql`: temporary sync of event "foto della serata" to pizzeria cover.
- `20260424145000_set_pizza_of_night_event_only.sql`: restores event-only behavior for "foto della serata" (no pizzeria sync).
- `20260424150000_cleanup_deleted_photo_references.sql`: clears stale DB references when a photo is deleted.
- `20260424151000_cleanup_updated_photo_references.sql`: updates DB references when a photo URL is replaced.
- `20260621000000_cancel_poll_admin_only.sql`: restricts open-poll deletion to admins only.
- `20260723130000_calendar_open_date_proposals.sql`: allows any authenticated participant (not just the poll owner/admin) to propose a date option on an open poll, for the calendar-based availability picker.
- `20260723140000_enable_realtime_planner_tables.sql`: adds `agenda_polls`, `agenda_poll_date_options`, `agenda_poll_date_votes`, and `pizzerias` to the `supabase_realtime` publication so the availability calendar updates live across connected members.
- `20260724100000_feedback_board.sql`: new `feedback` table (members submit/edit their own feedback, everyone reads, admin-only status/priority via RPC, admin-only delete).
- `20260724150000_invites_delete_admin.sql`: adds an admin-only `delete` policy on `invites`, for removing a pending (never-accepted) invite.

## Which file should I run?

- Brand-new Supabase project (empty DB):
  1. Run `20260422190500_init.sql`
  2. Then run later migrations (including `20260422191500_existing_db_security_sync.sql`)

- Existing Supabase project with tables already present:
  1. Skip `20260422190500_init.sql`
  2. Run `20260422191500_existing_db_security_sync.sql`
  3. Then run all future migrations in order

## Notes

- Always run files in timestamp order.
- New migrations introduced after April 24, 2026:
  - `20260424102000_visits_scheduled_at_and_admin_update.sql`
  - `20260424113000_pizza_of_night_single_tag.sql`
  - `20260424130000_visit_notes_multi_user.sql`
  - `20260424134500_reviews_allow_half_points.sql`
  - `20260424141000_pizzerias_custom_image.sql`
  - `20260424144000_set_pizza_of_night_sync_pizzeria_cover.sql`
  - `20260424145000_set_pizza_of_night_event_only.sql`
  - `20260424150000_cleanup_deleted_photo_references.sql`
  - `20260424151000_cleanup_updated_photo_references.sql`
  - `20260621000000_cancel_poll_admin_only.sql`
  - `20260723130000_calendar_open_date_proposals.sql`
  - `20260723140000_enable_realtime_planner_tables.sql`
  - `20260724100000_feedback_board.sql`
  - `20260724150000_invites_delete_admin.sql`
  - `20261216150000_reviews_attendees_only.sql`
  - `20261216170000_rename_pizzeria.sql`
  - `20261216180000_remove_member.sql`
  - `20261216190000_event_turns.sql`

## Naming convention

Use UTC timestamp + short name:

`YYYYMMDDHHMMSS_description.sql`

Example:

`20260423103000_add_reviews_index.sql`
