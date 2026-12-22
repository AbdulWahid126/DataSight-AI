-- =============================================================================
-- DataSight AI — Supabase Schema, RLS Policies & Storage Buckets
-- Run this entire script in your Supabase Dashboard -> SQL Editor.
-- Safe to re-run (uses IF NOT EXISTS / DROP POLICY IF EXISTS).
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.datasets (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    filename text not null,
    storage_path text not null,
    row_count integer not null default 0,
    col_count integer not null default 0,
    missing_values integer not null default 0,
    numeric_columns integer not null default 0,
    categorical_columns integer not null default 0,
    duplicate_rows integer not null default 0,
    memory_usage_mb double precision not null default 0,
    columns jsonb not null default '[]'::jsonb,
    preview jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists idx_datasets_user_created
    on public.datasets(user_id, created_at desc);

create table if not exists public.dataset_analyses (
    id uuid primary key default gen_random_uuid(),
    dataset_id uuid not null unique references public.datasets(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    analysis jsonb not null,
    suggested_questions jsonb not null default '[]'::jsonb,
    updated_at timestamptz not null default now()
);

create index if not exists idx_dataset_analyses_user
    on public.dataset_analyses(user_id);

create table if not exists public.chat_messages (
    id uuid primary key default gen_random_uuid(),
    dataset_id uuid not null references public.datasets(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    role text not null check (role in ('user', 'assistant')),
    content text not null,
    confidence integer,
    confidence_label text,
    created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_dataset_created
    on public.chat_messages(dataset_id, created_at asc);

create table if not exists public.dataset_charts (
    id uuid primary key default gen_random_uuid(),
    dataset_id uuid not null references public.datasets(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    chart_type text not null,
    explanation text not null,
    storage_path text not null,
    created_at timestamptz not null default now()
);

create index if not exists idx_dataset_charts_dataset_created
    on public.dataset_charts(dataset_id, created_at desc);

create table if not exists public.ai_insights (
    id uuid primary key default gen_random_uuid(),
    dataset_id uuid not null unique references public.datasets(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    executive_summary text not null default '',
    key_findings jsonb not null default '[]'::jsonb,
    recommendations jsonb not null default '[]'::jsonb,
    potential_risks jsonb not null default '[]'::jsonb,
    plain_english_explanation text not null default '',
    updated_at timestamptz not null default now()
);

create index if not exists idx_ai_insights_user
    on public.ai_insights(user_id);

create table if not exists public.user_settings (
    user_id uuid primary key references auth.users(id) on delete cascade,
    theme text not null default 'dark' check (theme in ('dark', 'light')),
    notifications boolean not null default true,
    auto_save boolean not null default true,
    updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Row Level Security (strict per-user isolation)
-- -----------------------------------------------------------------------------

alter table public.datasets enable row level security;
alter table public.dataset_analyses enable row level security;
alter table public.chat_messages enable row level security;
alter table public.dataset_charts enable row level security;
alter table public.ai_insights enable row level security;
alter table public.user_settings enable row level security;

-- datasets
drop policy if exists "datasets_select_own" on public.datasets;
drop policy if exists "datasets_insert_own" on public.datasets;
drop policy if exists "datasets_update_own" on public.datasets;
drop policy if exists "datasets_delete_own" on public.datasets;
create policy "datasets_select_own" on public.datasets for select using (auth.uid() = user_id);
create policy "datasets_insert_own" on public.datasets for insert with check (auth.uid() = user_id);
create policy "datasets_update_own" on public.datasets for update using (auth.uid() = user_id);
create policy "datasets_delete_own" on public.datasets for delete using (auth.uid() = user_id);

-- dataset_analyses
drop policy if exists "analyses_select_own" on public.dataset_analyses;
drop policy if exists "analyses_insert_own" on public.dataset_analyses;
drop policy if exists "analyses_update_own" on public.dataset_analyses;
drop policy if exists "analyses_delete_own" on public.dataset_analyses;
create policy "analyses_select_own" on public.dataset_analyses for select using (auth.uid() = user_id);
create policy "analyses_insert_own" on public.dataset_analyses for insert with check (auth.uid() = user_id);
create policy "analyses_update_own" on public.dataset_analyses for update using (auth.uid() = user_id);
create policy "analyses_delete_own" on public.dataset_analyses for delete using (auth.uid() = user_id);

-- chat_messages
drop policy if exists "chats_select_own" on public.chat_messages;
drop policy if exists "chats_insert_own" on public.chat_messages;
drop policy if exists "chats_delete_own" on public.chat_messages;
create policy "chats_select_own" on public.chat_messages for select using (auth.uid() = user_id);
create policy "chats_insert_own" on public.chat_messages for insert with check (auth.uid() = user_id);
create policy "chats_delete_own" on public.chat_messages for delete using (auth.uid() = user_id);

-- dataset_charts
drop policy if exists "charts_select_own" on public.dataset_charts;
drop policy if exists "charts_insert_own" on public.dataset_charts;
drop policy if exists "charts_delete_own" on public.dataset_charts;
create policy "charts_select_own" on public.dataset_charts for select using (auth.uid() = user_id);
create policy "charts_insert_own" on public.dataset_charts for insert with check (auth.uid() = user_id);
create policy "charts_delete_own" on public.dataset_charts for delete using (auth.uid() = user_id);

-- ai_insights
drop policy if exists "insights_select_own" on public.ai_insights;
drop policy if exists "insights_insert_own" on public.ai_insights;
drop policy if exists "insights_update_own" on public.ai_insights;
drop policy if exists "insights_delete_own" on public.ai_insights;
create policy "insights_select_own" on public.ai_insights for select using (auth.uid() = user_id);
create policy "insights_insert_own" on public.ai_insights for insert with check (auth.uid() = user_id);
create policy "insights_update_own" on public.ai_insights for update using (auth.uid() = user_id);
create policy "insights_delete_own" on public.ai_insights for delete using (auth.uid() = user_id);

-- user_settings
drop policy if exists "settings_select_own" on public.user_settings;
drop policy if exists "settings_insert_own" on public.user_settings;
drop policy if exists "settings_update_own" on public.user_settings;
drop policy if exists "settings_delete_own" on public.user_settings;
create policy "settings_select_own" on public.user_settings for select using (auth.uid() = user_id);
create policy "settings_insert_own" on public.user_settings for insert with check (auth.uid() = user_id);
create policy "settings_update_own" on public.user_settings for update using (auth.uid() = user_id);
create policy "settings_delete_own" on public.user_settings for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 3. Private Storage Buckets & Per-User Policies
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
    ('datasets', 'datasets', false, 26214400, array['text/csv', 'application/csv', 'application/vnd.ms-excel', 'text/plain']),
    ('charts', 'charts', false, 10485760, array['image/png'])
on conflict (id) do nothing;

-- datasets bucket policies: path format is {user_id}/{dataset_id}.csv
drop policy if exists "datasets_bucket_select_own" on storage.objects;
drop policy if exists "datasets_bucket_insert_own" on storage.objects;
drop policy if exists "datasets_bucket_delete_own" on storage.objects;
create policy "datasets_bucket_select_own" on storage.objects
    for select using (bucket_id = 'datasets' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "datasets_bucket_insert_own" on storage.objects
    for insert with check (bucket_id = 'datasets' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "datasets_bucket_delete_own" on storage.objects
    for delete using (bucket_id = 'datasets' and (storage.foldername(name))[1] = auth.uid()::text);

-- charts bucket policies: path format is {user_id}/{dataset_id}_{chart_id}.png
drop policy if exists "charts_bucket_select_own" on storage.objects;
drop policy if exists "charts_bucket_insert_own" on storage.objects;
drop policy if exists "charts_bucket_delete_own" on storage.objects;
create policy "charts_bucket_select_own" on storage.objects
    for select using (bucket_id = 'charts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "charts_bucket_insert_own" on storage.objects
    for insert with check (bucket_id = 'charts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "charts_bucket_delete_own" on storage.objects
    for delete using (bucket_id = 'charts' and (storage.foldername(name))[1] = auth.uid()::text);
