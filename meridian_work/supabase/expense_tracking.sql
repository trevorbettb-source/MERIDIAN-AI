-- MERIDIAN expense tracking
-- Run once in the Supabase SQL Editor.

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  description text not null check (length(trim(description)) between 1 and 180),
  category text not null check (category in (
    'inventory','rent','delivery','salaries','marketing',
    'utilities','equipment','software','travel','other'
  )),
  amount numeric(12,2) not null check (amount > 0),
  expense_date date not null default current_date,
  vendor text,
  payment_method text check (payment_method is null or payment_method in (
    'cash','mpesa','bank_transfer','card','other'
  )),
  notes text,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, id)
);

create index if not exists expenses_business_date_idx
  on public.expenses (business_id, expense_date desc);

alter table public.expenses enable row level security;

drop policy if exists "Members can manage expenses" on public.expenses;
create policy "Members can manage expenses"
  on public.expenses for all to authenticated
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

drop trigger if exists set_updated_at on public.expenses;
create trigger set_updated_at
  before update on public.expenses
  for each row execute function public.set_updated_at();

grant select, insert, update, delete on public.expenses to authenticated;
