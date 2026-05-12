-- Extends public.notifications so Essentials requests can notify without booking_requests rows.
--
-- Prerequisite: public.notifications and public.essentials_requests exist.
--
-- IMPORTANT: Applying `ALTER ... booking_request_id DROP NOT NULL` is safe for typical
-- booking-only rows (they keep a non-null booking_request_id).

alter table public.notifications drop constraint if exists notifications_request_link_present;

alter table public.notifications alter column booking_request_id drop not null;

alter table public.notifications add column if not exists essentials_request_id uuid references public.essentials_requests (id)
on delete cascade;

alter table public.notifications add constraint notifications_request_link_present check (
  booking_request_id is not null
  or essentials_request_id is not null
);

drop policy if exists "notifications_insert_as_essential_participant" on public.notifications;

create policy "notifications_insert_as_essential_participant"
on public.notifications for insert to authenticated
with check (
  auth.uid () = actor_profile_id
  and essentials_request_id is not null
  and booking_request_id is null
  and exists (
    select 1 from public.essentials_requests er
    where er.id = essentials_request_id
      and (
        (
          er.requester_id = actor_profile_id
          and er.seller_id = recipient_profile_id
        )
        or (
          er.seller_id = actor_profile_id
          and er.requester_id = recipient_profile_id
        )
      )
  )
);
