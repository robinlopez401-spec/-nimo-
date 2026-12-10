-- Ánimo / Aliado — consent foundation
-- No conversation or journal content is stored in this migration.
create extension if not exists pgcrypto;

create table if not exists public.ai_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose text not null check (purpose in ('ai_processing', 'contextual_memory', 'voice_processing')),
  consent_version text not null,
  granted boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists ai_consents_user_purpose_created_idx
  on public.ai_consents (user_id, purpose, created_at desc);

alter table public.ai_consents enable row level security;

create policy "Users can read their own AI consents"
  on public.ai_consents for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can create their own AI consent records"
  on public.ai_consents for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Explicitly prevent anonymous/public access; consent is append-only.
revoke all on table public.ai_consents from anon, public;
revoke update, delete on table public.ai_consents from authenticated;
grant select, insert on table public.ai_consents to authenticated;

comment on table public.ai_consents is
  'Append-only record of explicit user consent. A latest granted=false row revokes a purpose.';
