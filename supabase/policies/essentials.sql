-- CampusConnect: public.essentials (textbooks, calculators, other items).
-- Run once in the Supabase SQL Editor. Requires public.profiles(id).
--
-- `item_type` must match the app exactly: Textbook | Calculator | Other
--
-- If you previously created public.essentials_listings, migrate then drop it
-- (example — adjust column mapping if your legacy table differs).
--
-- If you already have lowercase item_type values, normalize before tightening CHECK:
--
-- update public.essentials set item_type =
--   case lower(trim(item_type))
--     when 'textbook' then 'Textbook'
--     when 'calculator' then 'Calculator'
--     when 'other' then 'Other'
--     else item_type
--   end;
--
-- Then replace the CHECK constraint / recreate this table definition as needed.
--
-- Existing databases: add listing_type (existing rows become For Sale):
--
-- alter table public.essentials add column if not exists listing_type text default 'For Sale';
-- alter table public.essentials alter column listing_type set default 'For Sale';
-- update public.essentials set listing_type = coalesce(listing_type, 'For Sale');
-- alter table public.essentials alter column listing_type set not null;
-- alter table public.essentials drop constraint if exists essentials_listing_type_check;
-- alter table public.essentials add constraint essentials_listing_type_check check (
--   listing_type in ('For Sale', 'For Rent', 'Free')
-- );

create table if not exists public.essentials (
  id uuid primary key default gen_random_uuid(),
  item_type text not null check (
    item_type in ('Textbook', 'Calculator', 'Other')
  ),
  listing_type text not null default 'For Sale' check (
    listing_type in ('For Sale', 'For Rent', 'Free')
  ),
  title text not null,
  course_code text,
  condition text,
  price numeric(12, 2) not null check (price >= 0),
  seller_id uuid not null references public.profiles (id) on delete cascade,
  campus_zone text,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists essentials_available_created_idx
  on public.essentials (is_available, created_at desc);

create index if not exists essentials_seller_idx
  on public.essentials (seller_id);

alter table public.essentials enable row level security;

-- Signed-in browse: visible available rows, plus own rows (any availability).
drop policy if exists "essentials_select_signed_in" on public.essentials;
create policy "essentials_select_signed_in"
  on public.essentials
  for select
  to authenticated
  using (
    is_available = true
    or seller_id = auth.uid()
  );

drop policy if exists "essentials_insert_own" on public.essentials;
create policy "essentials_insert_own"
  on public.essentials
  for insert
  to authenticated
  with check (seller_id = auth.uid());

drop policy if exists "essentials_update_own" on public.essentials;
create policy "essentials_update_own"
  on public.essentials
  for update
  to authenticated
  using (seller_id = auth.uid())
  with check (seller_id = auth.uid());

drop policy if exists "essentials_delete_own" on public.essentials;
create policy "essentials_delete_own"
  on public.essentials
  for delete
  to authenticated
  using (seller_id = auth.uid());

-- Migrating existing DB with lowercase constraint (optional):
--
-- alter table public.essentials drop constraint if exists essentials_item_type_check;
-- alter table public.essentials add constraint essentials_item_type_check check (
--   item_type in ('Textbook', 'Calculator', 'Other')
-- );
