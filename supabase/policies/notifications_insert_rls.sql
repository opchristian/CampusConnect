-- CampusConnect: allow authenticated senders to INSERT a notification for the *other*
-- booking participant. Run in Supabase SQL Editor if chat/booking notifications fail with
-- RLS errors.
--
-- Requires: public.notifications with RLS enabled; public.booking_requests readable by
-- participants under the same EXISTS pattern used for booking_messages.
--
-- Client inserts must NOT use `.select()` after insert: SELECT policy is usually
-- recipient-only; the actor would not see the new row.

drop policy if exists "notifications_insert_as_booking_actor" on public.notifications;
create policy "notifications_insert_as_booking_actor"
  on public.notifications
  for insert
  to authenticated
  with check (
    auth.uid() = actor_profile_id
    and booking_request_id is not null
    and exists (
      select 1
      from public.booking_requests br
      where br.id = booking_request_id
        and (
          (
            br.requester_profile_id = actor_profile_id
            and br.provider_profile_id = recipient_profile_id
          )
          or (
            br.provider_profile_id = actor_profile_id
            and br.requester_profile_id = recipient_profile_id
          )
        )
    )
  );
