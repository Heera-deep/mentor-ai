create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.set_updated_at()
returns trigger language plpgsql security definer set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text not null default '',
  preferred_language text not null default 'English',
  default_session_duration integer not null default 15 check (default_session_duration between 5 and 30),
  theme text not null default 'dark' check (theme in ('dark', 'light', 'system')),
  transcript_consent boolean not null default false,
  transcript_consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_name text;
  v_avatar text;
begin
  v_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), nullif(trim(new.raw_user_meta_data ->> 'name'), ''), nullif(trim(new.raw_user_meta_data ->> 'user_name'), ''), split_part(coalesce(new.email, ''), '@', 1), 'Learner');
  v_avatar := coalesce(nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''), nullif(trim(new.raw_user_meta_data ->> 'picture'), ''), '');
  insert into public.profiles (id, full_name, email, avatar_url)
  values (new.id, v_name, coalesce(new.email, ''), v_avatar)
  on conflict (id) do update set
    email = case when excluded.email <> '' then excluded.email else public.profiles.email end,
    avatar_url = case when public.profiles.avatar_url = '' and excluded.avatar_url <> '' then excluded.avatar_url else public.profiles.avatar_url end;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function private.set_updated_at();

create table if not exists public.tutors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  tutor_name text not null check (char_length(trim(tutor_name)) between 2 and 80),
  category text not null check (char_length(trim(category)) between 2 and 80),
  category_group text not null default 'Custom Tutor',
  skill_level text not null default 'Beginner',
  learning_goal text not null check (char_length(trim(learning_goal)) between 3 and 500),
  preferred_language text not null default 'English',
  teaching_style text not null default 'Encouraging & Interactive',
  focus_areas text not null default '',
  session_duration integer not null default 15 check (session_duration between 5 and 30),
  personalization_data jsonb not null default '{}'::jsonb,
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists tutors_set_updated_at on public.tutors;
create trigger tutors_set_updated_at before update on public.tutors for each row execute function private.set_updated_at();
create index if not exists tutors_user_updated_idx on public.tutors (user_id, updated_at desc);

create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  tutor_id uuid references public.tutors(id) on delete set null,
  tutor_name_snapshot text not null default '',
  category_snapshot text not null default '',
  elevenlabs_conversation_id text unique,
  status text not null default 'connecting' check (status in ('connecting', 'active', 'completed', 'interrupted', 'failed')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  max_duration_seconds integer not null default 900 check (max_duration_seconds between 60 and 1800),
  summary text,
  summary_status text not null default 'unavailable' check (summary_status in ('pending', 'available', 'unavailable')),
  transcript_saved boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists learning_sessions_set_updated_at on public.learning_sessions;
create trigger learning_sessions_set_updated_at before update on public.learning_sessions for each row execute function private.set_updated_at();
create index if not exists learning_sessions_user_started_idx on public.learning_sessions (user_id, started_at desc);
create index if not exists learning_sessions_tutor_idx on public.learning_sessions (tutor_id, started_at desc);
create unique index if not exists learning_sessions_one_active_per_user_idx on public.learning_sessions (user_id) where status in ('connecting', 'active');

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) > 0),
  sequence_index integer not null check (sequence_index >= 0),
  time_in_call_secs numeric,
  source text not null default 'client' check (source in ('client', 'webhook')),
  created_at timestamptz not null default now(),
  constraint messages_session_seq_unique unique (session_id, sequence_index)
);
create index if not exists messages_session_seq_idx on public.messages (session_id, sequence_index asc);
create index if not exists messages_content_fts_idx on public.messages using gin (to_tsvector('english', content));

alter table public.profiles enable row level security;
alter table public.tutors enable row level security;
alter table public.learning_sessions enable row level security;
alter table public.messages enable row level security;

revoke all on public.profiles, public.tutors, public.learning_sessions, public.messages from anon, public;
grant select, insert, update, delete on public.profiles, public.tutors, public.learning_sessions, public.messages to authenticated;

create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profiles_delete_own" on public.profiles for delete to authenticated using ((select auth.uid()) = id);

create policy "tutors_select_own" on public.tutors for select to authenticated using ((select auth.uid()) = user_id);
create policy "tutors_insert_own" on public.tutors for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "tutors_update_own" on public.tutors for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "tutors_delete_own" on public.tutors for delete to authenticated using ((select auth.uid()) = user_id);

create policy "sessions_select_own" on public.learning_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy "sessions_insert_own" on public.learning_sessions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "sessions_update_own" on public.learning_sessions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "sessions_delete_own" on public.learning_sessions for delete to authenticated using ((select auth.uid()) = user_id);

create policy "messages_select_own" on public.messages for select to authenticated using ((select auth.uid()) = user_id and exists (select 1 from public.learning_sessions s where s.id = session_id and s.user_id = (select auth.uid())));
create policy "messages_insert_own" on public.messages for insert to authenticated with check ((select auth.uid()) = user_id and exists (select 1 from public.learning_sessions s where s.id = session_id and s.user_id = (select auth.uid())));
create policy "messages_delete_own" on public.messages for delete to authenticated using ((select auth.uid()) = user_id);