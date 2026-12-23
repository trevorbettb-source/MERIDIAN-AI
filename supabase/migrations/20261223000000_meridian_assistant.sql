-- MERIDIAN Business JARVIS: private assistant conversation storage.
-- Apply after supabase/schema.sql. Uses the signed-in user's JWT and existing business membership checks.

create table if not exists public.assistant_threads (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New conversation' check (length(title) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, id)
);

create table if not exists public.assistant_messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  thread_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null check (length(content) between 1 and 12000),
  created_at timestamptz not null default now(),
  foreign key (business_id, thread_id)
    references public.assistant_threads(business_id, id) on delete cascade
);

create index if not exists assistant_threads_user_updated_idx
  on public.assistant_threads(user_id, updated_at desc);
create index if not exists assistant_messages_thread_created_idx
  on public.assistant_messages(thread_id, created_at);

alter table public.assistant_threads enable row level security;
alter table public.assistant_messages enable row level security;

drop policy if exists "Users can read their own assistant threads" on public.assistant_threads;
create policy "Users can read their own assistant threads"
  on public.assistant_threads for select to authenticated
  using (user_id = auth.uid() and public.is_business_member(business_id));

drop policy if exists "Users can create their own assistant threads" on public.assistant_threads;
create policy "Users can create their own assistant threads"
  on public.assistant_threads for insert to authenticated
  with check (user_id = auth.uid() and public.is_business_member(business_id));

drop policy if exists "Users can update their own assistant threads" on public.assistant_threads;
create policy "Users can update their own assistant threads"
  on public.assistant_threads for update to authenticated
  using (user_id = auth.uid() and public.is_business_member(business_id))
  with check (user_id = auth.uid() and public.is_business_member(business_id));

drop policy if exists "Users can read messages in their own threads" on public.assistant_messages;
create policy "Users can read messages in their own threads"
  on public.assistant_messages for select to authenticated
  using (
    user_id = auth.uid()
    and public.is_business_member(business_id)
    and exists (
      select 1 from public.assistant_threads t
      where t.id = thread_id and t.business_id = assistant_messages.business_id
        and t.user_id = auth.uid()
    )
  );

drop policy if exists "Users can add messages to their own threads" on public.assistant_messages;
create policy "Users can add messages to their own threads"
  on public.assistant_messages for insert to authenticated
  with check (
    user_id = auth.uid()
    and public.is_business_member(business_id)
    and exists (
      select 1 from public.assistant_threads t
      where t.id = thread_id and t.business_id = assistant_messages.business_id
        and t.user_id = auth.uid()
    )
  );

drop trigger if exists assistant_threads_set_updated_at on public.assistant_threads;
create trigger assistant_threads_set_updated_at
  before update on public.assistant_threads
  for each row execute function public.set_updated_at();

grant select, insert, update on public.assistant_threads to authenticated;
grant select, insert on public.assistant_messages to authenticated;


-- Per-user quota: 8 requests per minute and 100 per day.
-- The function runs as the caller; RLS restricts event rows to that user.
create table if not exists public.assistant_request_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists assistant_request_events_user_time_idx
  on public.assistant_request_events(user_id, created_at desc);
alter table public.assistant_request_events enable row level security;

drop policy if exists "Users can read their own assistant quota events" on public.assistant_request_events;
create policy "Users can read their own assistant quota events"
  on public.assistant_request_events for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own assistant quota events" on public.assistant_request_events;
create policy "Users can create their own assistant quota events"
  on public.assistant_request_events for insert to authenticated
  with check ((select auth.uid()) = user_id);

grant select, insert on public.assistant_request_events to authenticated;
revoke update, delete, truncate, references, trigger on public.assistant_request_events from anon, authenticated;

create or replace function public.consume_assistant_quota()
returns boolean
language plpgsql
security invoker
set search_path = public, pg_temp
as $quota$
declare
  recent_count integer;
  daily_count integer;
begin
  if auth.uid() is null then return false; end if;

  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));

  select count(*) into recent_count
  from public.assistant_request_events
  where user_id = auth.uid() and created_at > now() - interval '1 minute';

  if recent_count >= 8 then return false; end if;

  select count(*) into daily_count
  from public.assistant_request_events
  where user_id = auth.uid() and created_at > now() - interval '1 day';

  if daily_count >= 100 then return false; end if;

  insert into public.assistant_request_events(user_id) values(auth.uid());
  return true;
end;
$quota$;

revoke all on function public.consume_assistant_quota() from public;
grant execute on function public.consume_assistant_quota() to authenticated;
