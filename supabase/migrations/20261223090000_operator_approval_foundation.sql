-- MERIDIAN Operator foundation: durable action proposals and append-only audit events.
-- No action can execute from the browser. Only trusted server-side functions may
-- create, approve, transition, or execute requests after entitlement checks.

create table if not exists public.operator_action_requests (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  requested_by uuid not null references auth.users(id),
  action_type text not null check (action_type in (
    'update_order_status',
    'adjust_inventory',
    'draft_customer_message'
  )),
  title text not null check (length(trim(title)) between 1 and 160),
  rationale text not null check (length(trim(rationale)) between 1 and 2000),
  payload jsonb not null default '{}'::jsonb
    check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 16000),
  status text not null default 'awaiting_approval'
    check (status in (
      'awaiting_approval','approved','rejected','executing',
      'completed','failed','cancelled','expired'
    )),
  idempotency_key uuid not null,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  executed_at timestamptz,
  expires_at timestamptz not null default (now() + interval '24 hours'),
  result jsonb check (result is null or jsonb_typeof(result) = 'object'),
  failure_code text check (failure_code is null or length(failure_code) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, idempotency_key),
  unique (business_id, id),
  check (
    (status not in ('approved','executing','completed') or
      (approved_by is not null and approved_at is not null))
  ),
  check (status <> 'completed' or executed_at is not null)
);

create index if not exists operator_requests_business_status_created_idx
  on public.operator_action_requests (business_id, status, created_at desc);
create index if not exists operator_requests_requester_created_idx
  on public.operator_action_requests (requested_by, created_at desc);

create table if not exists public.operator_action_events (
  id bigint generated always as identity primary key,
  business_id uuid not null,
  request_id uuid not null,
  actor_id uuid references auth.users(id),
  event_type text not null check (event_type in (
    'proposed','approved','rejected','execution_started',
    'execution_succeeded','execution_failed','cancelled','expired'
  )),
  details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(details) = 'object' and octet_length(details::text) <= 8000),
  created_at timestamptz not null default now(),
  foreign key (business_id, request_id)
    references public.operator_action_requests(business_id, id) on delete cascade
);

create index if not exists operator_events_request_created_idx
  on public.operator_action_events (request_id, created_at);

alter table public.operator_action_requests enable row level security;
alter table public.operator_action_events enable row level security;

-- The browser can inspect only requests it created or requests visible to
-- business owners/admins. It cannot directly insert, approve, update, or delete.
revoke all on public.operator_action_requests from anon, authenticated;
grant select on public.operator_action_requests to authenticated;

drop policy if exists "Authorized members can read operator requests"
  on public.operator_action_requests;
create policy "Authorized members can read operator requests"
  on public.operator_action_requests for select to authenticated
  using (
    public.is_business_member(business_id)
    and (
      requested_by = (select auth.uid())
      or exists (
        select 1 from public.business_members bm
        where bm.business_id = operator_action_requests.business_id
          and bm.user_id = (select auth.uid())
          and bm.role in ('owner','admin')
      )
    )
  );

-- Audit history is read-only to the browser and follows the same visibility.
revoke all on public.operator_action_events from anon, authenticated;
grant select on public.operator_action_events to authenticated;

drop policy if exists "Authorized members can read operator events"
  on public.operator_action_events;
create policy "Authorized members can read operator events"
  on public.operator_action_events for select to authenticated
  using (
    public.is_business_member(business_id)
    and (
      exists (
        select 1 from public.operator_action_requests r
        where r.id = operator_action_events.request_id
          and r.business_id = operator_action_events.business_id
          and r.requested_by = (select auth.uid())
      )
      or exists (
        select 1 from public.business_members bm
        where bm.business_id = operator_action_events.business_id
          and bm.user_id = (select auth.uid())
          and bm.role in ('owner','admin')
      )
    )
  );

comment on table public.operator_action_requests is
  'Server-managed approval queue for MERIDIAN Operator. Browser clients have read-only access.';
comment on table public.operator_action_events is
  'Append-only server-managed audit trail for MERIDIAN Operator actions.';

-- Keep privileged access explicit; these tables are server-managed only.
grant all on public.operator_action_requests to service_role;
grant all on public.operator_action_events to service_role;
grant usage, select on sequence public.operator_action_events_id_seq to service_role;
