-- Example RLS for `public.profiles` so authenticated users can ensure their own row.
-- Adjust to match your schema and lock down SELECT as needed for public provider pages.
--
-- Prerequisites: `profiles.id` is the Supabase Auth user UUID for marketplace accounts.
-- Seeded slug-shaped ids (e.g. provider mocks) remain readable if policies allow anon SELECT.

-- alter table public.profiles enable row level security;

-- create policy "profiles_select_own_or_public"
-- on public.profiles
-- for select
-- using (true);

-- create policy "profiles_insert_own"
-- on public.profiles
-- for insert
-- with check (auth.uid() = id);

-- create policy "profiles_update_own"
-- on public.profiles
-- for update
-- using (auth.uid() = id)
-- with check (auth.uid() = id);
