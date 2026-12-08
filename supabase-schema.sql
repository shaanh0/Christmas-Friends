-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.christmas_assignments (
  id bigint generated always as identity primary key,
  batch_id text not null,
  participant_name text not null,
  friend_name text not null,
  token_hash text not null unique,
  created_at timestamptz not null default now()
);

-- Do not expose this table to browsers. Only Netlify Functions use the service-role key.
alter table public.christmas_assignments enable row level security;
revoke all on public.christmas_assignments from anon, authenticated;
