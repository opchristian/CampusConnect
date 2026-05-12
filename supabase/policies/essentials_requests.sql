-- CampusConnect: peer requests for Essentials items (separate from service bookings).
-- Run after public.essentials and public.profiles exist.
-- Optionally run notifications_essentials_extension.sql so accept/decline can notify via public.notifications.

create table if not exists public.essentials_requests (
  id uuid primary key default gen_random_uuid (),
  essential_id uuid not null references public.essentials (id) on delete cascade,
  requester_id uuid not null references public.profiles (id) on delete cascade,
  seller_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (
    status in (
      'pending',
      'accepted',
      'declined',
      'completed',
      'cancelled'
    )
  ),
  message text,
  created_at timestamptz not null default now(),
  constraint essentials_requests_buyer_neq_seller check (requester_id <> seller_id)
);

-- One pending request per (item, buyer). Other statuses can repeat across time.
create unique index if not exists essentials_requests_unique_pending_per_buyer_item
  on public.essentials_requests (essential_id, requester_id)
  where (status = 'pending');

create index if not exists essentials_requests_seller_created_idx
  on public.essentials_requests (seller_id, created_at desc);

create index if not exists essentials_requests_requester_created_idx
  on public.essentials_requests (requester_id, created_at desc);

create index if not exists essentials_requests_essential_idx
  on public.essentials_requests (essential_id);

alter table public.essentials_requests enable row level security;

drop policy if exists "essentials_requests_select_own" on public.essentials_requests;

create policy "essentials_requests_select_own"
on public.essentials_requests for select to authenticated using (
  requester_id = auth.uid ()
  or seller_id = auth.uid ()
);

drop policy if exists "essentials_requests_insert_as_buyer" on public.essentials_requests;

-- Buyer creates a row; item must exist, be available, and seller_id must match the listing owner.
create policy "essentials_requests_insert_as_buyer"
on public.essentials_requests for insert to authenticated
with check (
  requester_id = auth.uid ()
  and exists (
    select
      1
    from
      public.essentials e
    where
      e.id = essential_id
      and e.seller_id = seller_id
      and e.is_available = true
      and e.seller_id <> auth.uid ()
  )
);

drop policy if exists "essentials_requests_update_seller_decide" on public.essentials_requests;

-- Seller accepts / declines / marks completed only for their inbound requests.
create policy "essentials_requests_update_seller_decide"
on public.essentials_requests for update to authenticated using (seller_id = auth.uid ())
with check (seller_id = auth.uid ());
