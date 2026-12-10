-- Write to Awake — Supabase Database Schema
-- Run this SQL once in your Supabase Dashboard -> SQL Editor

create table if not exists public.articles (
  slug text primary key,
  index_code text not null default '01',
  category text not null default 'essays',
  date text not null,
  read_minutes integer not null default 3,
  featured boolean not null default false,
  status text not null default 'published',
  title jsonb not null default '{"vi":"","en":""}'::jsonb,
  subtitle jsonb not null default '{"vi":"","en":""}'::jsonb,
  reflection jsonb not null default '{"vi":"","en":""}'::jsonb,
  excerpt jsonb not null default '{"vi":"","en":""}'::jsonb,
  featured_quote jsonb,
  tags jsonb not null default '{"vi":[],"en":[]}'::jsonb,
  blocks jsonb not null default '[]'::jsonb,
  rich_html jsonb not null default '{"vi":"","en":""}'::jsonb,
  cover_image text,
  line_height text default '1.8',
  content_width text default 'standard',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text,
  message text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.articles enable row level security;
alter table public.contact_messages enable row level security;

-- Public & Author policies for Write to Awake
drop policy if exists "Allow read articles" on public.articles;
create policy "Allow read articles"
  on public.articles for select
  using (true);

drop policy if exists "Allow insert articles" on public.articles;
create policy "Allow insert articles"
  on public.articles for insert
  with check (true);

drop policy if exists "Allow update articles" on public.articles;
create policy "Allow update articles"
  on public.articles for update
  using (true)
  with check (true);

drop policy if exists "Allow delete articles" on public.articles;
create policy "Allow delete articles"
  on public.articles for delete
  using (true);

drop policy if exists "Allow insert contact messages" on public.contact_messages;
create policy "Allow insert contact messages"
  on public.contact_messages for insert
  with check (true);
