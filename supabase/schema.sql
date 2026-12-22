-- ============================================================================
-- Write to Awake — Supabase Database & Storage Schema (Phân dữ liệu chuẩn)
-- Chạy file này 1 lần trong Supabase Dashboard -> SQL Editor (hoặc qua CLI/psql)
-- An toàn khi chạy lại nhiều lần (idempotent)
-- ============================================================================

create extension if not exists pgcrypto;

-- Helper trigger: tự động cập nhật updated_at mỗi khi sửa bản ghi
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. BẢNG BÀI VIẾT (public.articles) — Tách rõ chuyên mục & trạng thái
-- ============================================================================
create table if not exists public.articles (
  slug text primary key,
  index_code text not null default '01',
  category text not null default 'essays'
    check (category in ('philosophy', 'psychology', 'essays', 'fiction')),
  date text not null,
  read_minutes integer not null default 3 check (read_minutes >= 1),
  featured boolean not null default false,
  status text not null default 'published'
    check (status in ('published', 'draft')),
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

create index if not exists idx_articles_status_category_created
  on public.articles (status, category, created_at desc);

create index if not exists idx_articles_featured
  on public.articles (featured)
  where featured = true;

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. BẢNG GHI CHÚ BÊN LỀ (public.marginalia) — Liên kết theo bài viết
-- ============================================================================
create table if not exists public.marginalia (
  id uuid primary key default gen_random_uuid(),
  article_slug text not null,
  selected_text text not null,
  note text not null,
  author_name text not null default 'Một người ghé đọc',
  status text not null default 'pending'
    check (status in ('pending', 'approved')),
  created_at timestamptz not null default now()
);

-- Gắn khóa ngoại nếu chưa có (xóa bài viết sẽ tự dọn ghi chú liên quan)
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'fk_marginalia_article_slug'
  ) then
    alter table public.marginalia
      add constraint fk_marginalia_article_slug
      foreign key (article_slug)
      references public.articles(slug)
      on delete cascade
      not valid;
  end if;
end $$;

create index if not exists idx_marginalia_article_status_created
  on public.marginalia (article_slug, status, created_at desc);

-- ============================================================================
-- 3. BẢNG THƯ LIÊN HỆ (public.contact_messages)
-- ============================================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.contact_messages
  add column if not exists is_read boolean not null default false;

create index if not exists idx_contact_messages_read_created
  on public.contact_messages (is_read, created_at desc);

-- ============================================================================
-- 4. BẢNG CẤU HÌNH TÁC GIẢ (public.site_settings) — Đồng bộ mật khẩu đa thiết bị
-- ============================================================================
create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

insert into public.site_settings (key, value)
values ('author_passcode', 'awake2026')
on conflict (key) do nothing;

-- ============================================================================
-- 5. VIEW PHÂN NHÓM DỮ LIỆU (xem nhanh trong Supabase Table Editor)
-- ============================================================================
create or replace view public.published_articles as
  select slug, index_code, category, date, read_minutes, featured, title->>'vi' as title_vi, created_at, updated_at
  from public.articles
  where status = 'published'
  order by created_at desc;

create or replace view public.draft_articles as
  select slug, index_code, category, date, title->>'vi' as title_vi, updated_at
  from public.articles
  where status = 'draft'
  order by updated_at desc;

create or replace view public.pending_marginalia as
  select id, article_slug, author_name, selected_text, note, created_at
  from public.marginalia
  where status = 'pending'
  order by created_at desc;

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.articles enable row level security;
alter table public.contact_messages enable row level security;
alter table public.marginalia enable row level security;
alter table public.site_settings enable row level security;

-- Articles
drop policy if exists "Allow read articles" on public.articles;
create policy "Allow read articles"
  on public.articles for select using (true);

drop policy if exists "Allow insert articles" on public.articles;
create policy "Allow insert articles"
  on public.articles for insert with check (true);

drop policy if exists "Allow update articles" on public.articles;
create policy "Allow update articles"
  on public.articles for update using (true) with check (true);

drop policy if exists "Allow delete articles" on public.articles;
create policy "Allow delete articles"
  on public.articles for delete using (true);

-- Marginalia
drop policy if exists "Allow read marginalia" on public.marginalia;
create policy "Allow read marginalia"
  on public.marginalia for select using (true);

drop policy if exists "Allow insert marginalia" on public.marginalia;
create policy "Allow insert marginalia"
  on public.marginalia for insert with check (true);

drop policy if exists "Allow update marginalia" on public.marginalia;
create policy "Allow update marginalia"
  on public.marginalia for update using (true) with check (true);

drop policy if exists "Allow delete marginalia" on public.marginalia;
create policy "Allow delete marginalia"
  on public.marginalia for delete using (true);

-- Contact messages
drop policy if exists "Allow read contact messages" on public.contact_messages;
create policy "Allow read contact messages"
  on public.contact_messages for select using (true);

drop policy if exists "Allow insert contact messages" on public.contact_messages;
create policy "Allow insert contact messages"
  on public.contact_messages for insert with check (true);

drop policy if exists "Allow update contact messages" on public.contact_messages;
create policy "Allow update contact messages"
  on public.contact_messages for update using (true) with check (true);

drop policy if exists "Allow delete contact messages" on public.contact_messages;
create policy "Allow delete contact messages"
  on public.contact_messages for delete using (true);

-- Site settings
drop policy if exists "Allow read site settings" on public.site_settings;
create policy "Allow read site settings"
  on public.site_settings for select using (true);

drop policy if exists "Allow upsert site settings" on public.site_settings;
create policy "Allow upsert site settings"
  on public.site_settings for insert with check (true);

drop policy if exists "Allow update site settings" on public.site_settings;
create policy "Allow update site settings"
  on public.site_settings for update using (true) with check (true);

-- ============================================================================
-- 7. SUPABASE STORAGE BUCKET (media) — Tách riêng ảnh bìa & ảnh bài viết
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read media" on storage.objects;
create policy "Public read media"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Allow upload media" on storage.objects;
create policy "Allow upload media"
  on storage.objects for insert
  with check (bucket_id = 'media');

drop policy if exists "Allow delete media" on storage.objects;
create policy "Allow delete media"
  on storage.objects for delete
  using (bucket_id = 'media');

-- ============================================================================
-- 8. CẤP QUYỀN TRUY CẬP REST API CHO ROLE anon & authenticated
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
