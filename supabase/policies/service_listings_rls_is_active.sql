-- If the app uses `is_active` but you still see:
--   column service_listings.active does not exist
-- a row-level security policy (or view) on this table is likely still referencing `active`.
--
-- 1) In Supabase: Authentication → Policies → service_listings — open each policy
--    and change expressions from `active` to `is_active`.
--
-- 2) Or run something like the following (adjust policy name to match your project):

-- drop policy if exists "Allow public read of active service listings" on public.service_listings;

-- create policy "service_listings_select_is_active"
--   on public.service_listings
--   for select
--   to anon, authenticated
--   using (is_active = true);
