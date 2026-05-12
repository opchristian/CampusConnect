-- CampusConnect: anon can INSERT booking_requests and SELECT rows so PostgREST
-- `insert(...).select("id")` returns the new primary key. Narrow policies when Auth ships.

-- alter table public.booking_requests enable row level security;

-- drop policy if exists "booking_requests_insert_public" on public.booking_requests;
-- create policy "booking_requests_insert_public"
--   on public.booking_requests
--   for insert
--   to anon, authenticated
--   with check (true);

-- drop policy if exists "booking_requests_select_public" on public.booking_requests;
-- create policy "booking_requests_select_public"
--   on public.booking_requests
--   for select
--   to anon, authenticated
--   using (true);

-- Booking lifecycle statuses include two-sided completion:
-- pending → accepted | declined; accepted → completion_requested → completed (student confirms).
-- If `booking_requests.status` uses a CHECK constraint, extend it to allow:
--   completion_requested, completed
