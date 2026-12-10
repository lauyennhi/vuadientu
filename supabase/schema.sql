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

create table if not exists public.marginalia (
  id uuid primary key default gen_random_uuid(),
  article_slug text not null,
  selected_text text not null,
  note text not null,
  author_name text not null default 'Một người ghé đọc',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.articles enable row level security;
alter table public.contact_messages enable row level security;
alter table public.marginalia enable row level security;

-- Articles policies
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

-- Contact messages policy
drop policy if exists "Allow insert contact messages" on public.contact_messages;
create policy "Allow insert contact messages"
  on public.contact_messages for insert
  with check (true);

-- Marginalia policies
drop policy if exists "Allow read marginalia" on public.marginalia;
create policy "Allow read marginalia"
  on public.marginalia for select
  using (true);

drop policy if exists "Allow insert marginalia" on public.marginalia;
create policy "Allow insert marginalia"
  on public.marginalia for insert
  with check (true);

drop policy if exists "Allow update marginalia" on public.marginalia;
create policy "Allow update marginalia"
  on public.marginalia for update
  using (true)
  with check (true);

drop policy if exists "Allow delete marginalia" on public.marginalia;
create policy "Allow delete marginalia"
  on public.marginalia for delete
  using (true);
