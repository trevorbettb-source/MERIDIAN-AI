-- MERIDIAN initial production schema
-- Apply in the Supabase SQL Editor. All business data is tenant-scoped with RLS.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 120),
  industry text not null default 'fashion_beauty'
    check (industry in ('fashion_beauty','food_beverage','retail','other')),
  currency_code char(3) not null default 'KES',
  country_code char(2) not null default 'KE',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_members (
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','admin','staff')),
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 160),
  description text,
  sku text,
  variant text,
  price numeric(12,2) not null check (price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, sku),
  unique (business_id, id)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  full_name text not null check (length(trim(full_name)) between 1 and 160),
  phone text,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, id)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid,
  order_number text not null,
  status text not null default 'pending'
    check (status in ('pending','awaiting_payment','processing','ready_to_ship','shipped','delivered','cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','pending','paid','partially_refunded','refunded','failed')),
  currency_code char(3) not null default 'KES',
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, order_number),
  unique (business_id, id),
  foreign key (business_id, customer_id) references public.customers(business_id, id) on delete set null (customer_id)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid,
  product_name text not null,
  variant text,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) generated always as (quantity * unit_price) stored,
  foreign key (business_id, order_id) references public.orders(business_id, id) on delete cascade,
  foreign key (business_id, product_id) references public.products(business_id, id) on delete set null (product_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid,
  channel text not null default 'manual'
    check (channel in ('whatsapp','instagram','facebook','tiktok','webchat','manual')),
  external_thread_id text,
  status text not null default 'open' check (status in ('open','pending','closed')),
  assigned_to uuid references auth.users(id) on delete set null,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, channel, external_thread_id),
  unique (business_id, id),
  foreign key (business_id, customer_id) references public.customers(business_id, id) on delete set null (customer_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  conversation_id uuid not null,
  direction text not null check (direction in ('inbound','outbound','internal')),
  body text not null,
  external_message_id text,
  delivery_status text not null default 'local'
    check (delivery_status in ('local','queued','sent','delivered','read','failed')),
  sent_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (business_id, conversation_id) references public.conversations(business_id, id) on delete cascade
);

create index if not exists products_business_active_idx on public.products (business_id, is_active);
create index if not exists customers_business_name_idx on public.customers (business_id, full_name);
create index if not exists orders_business_created_idx on public.orders (business_id, created_at desc);
create index if not exists conversations_business_activity_idx on public.conversations (business_id, last_message_at desc);
create index if not exists messages_conversation_created_idx on public.messages (conversation_id, created_at);

create or replace function public.is_business_member(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.business_members
    where business_id = target_business_id and user_id = auth.uid()
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','businesses','products','customers','orders','conversations'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.create_business(
  business_name text,
  business_industry text default 'fashion_beauty'
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare new_business_id uuid;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to create a workspace';
  end if;

  insert into public.businesses (name, industry, created_by)
  values (trim(business_name), business_industry, auth.uid())
  returning id into new_business_id;

  insert into public.business_members (business_id, user_id, role)
  values (new_business_id, auth.uid(), 'owner');

  return new_business_id;
end;
$$;

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated using (id = auth.uid());
create policy "Users can update their own profile"
  on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Members can read their businesses"
  on public.businesses for select to authenticated using (public.is_business_member(id));
create policy "Members can update their businesses"
  on public.businesses for update to authenticated using (public.is_business_member(id)) with check (public.is_business_member(id));

create policy "Members can read workspace membership"
  on public.business_members for select to authenticated using (public.is_business_member(business_id));

create policy "Members can manage products"
  on public.products for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));
create policy "Members can manage customers"
  on public.customers for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));
create policy "Members can manage orders"
  on public.orders for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));
create policy "Members can manage order items"
  on public.order_items for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));
create policy "Members can manage conversations"
  on public.conversations for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));
create policy "Members can manage messages"
  on public.messages for all to authenticated using (public.is_business_member(business_id)) with check (public.is_business_member(business_id));

revoke all on function public.is_business_member(uuid) from public;
revoke all on function public.create_business(text,text) from public;
grant execute on function public.is_business_member(uuid) to authenticated;
grant execute on function public.create_business(text,text) to authenticated;
