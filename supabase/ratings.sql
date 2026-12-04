-- Rode uma vez no Supabase: SQL Editor > New query > colar > Run.
create table if not exists public.ratings (
  id bigint generated always as identity primary key,
  rater_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  rated_id uuid not null references auth.users(id) on delete cascade,
  score int not null check (score between 1 and 5),
  created_at timestamptz not null default now(),
  unique (rater_id, rated_id),
  check (rater_id <> rated_id)
);
alter table public.ratings enable row level security;
create policy "ver avaliacoes" on public.ratings for select to authenticated using (true);
create policy "dar avaliacao" on public.ratings for insert to authenticated with check (rater_id = auth.uid());
create policy "mudar avaliacao" on public.ratings for update to authenticated using (rater_id = auth.uid());

-- Lista garçons ou restaurantes (só id e nome) para quem está logado poder avaliar.
create or replace function public.list_accounts(kind text)
returns table (id uuid, name text)
language sql security definer set search_path = public as $$
  select u.id, coalesce(u.raw_user_meta_data->>'name', u.email)
  from auth.users u
  where u.raw_user_meta_data->>'type' = kind and auth.uid() is not null
  order by 2;
$$;
revoke all on function public.list_accounts(text) from public, anon;
grant execute on function public.list_accounts(text) to authenticated;
