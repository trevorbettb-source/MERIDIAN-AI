-- MERIDIAN cost of goods sold (COGS)
-- Run this as a NEW query in the Supabase SQL Editor.
-- Existing products and historical order items remain NULL until their costs are entered;
-- we deliberately do not guess historical purchase costs.

alter table public.products
  add column if not exists cost_price numeric(12,2);

alter table public.products
  drop constraint if exists products_cost_price_nonnegative;

alter table public.products
  add constraint products_cost_price_nonnegative
  check (cost_price is null or cost_price >= 0);

alter table public.order_items
  add column if not exists unit_cost numeric(12,2);

alter table public.order_items
  drop constraint if exists order_items_unit_cost_nonnegative;

alter table public.order_items
  add constraint order_items_unit_cost_nonnegative
  check (unit_cost is null or unit_cost >= 0);

create or replace function public.snapshot_order_item_cost()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.product_id is not null then
    select p.cost_price
      into new.unit_cost
    from public.products p
    where p.id = new.product_id
      and p.business_id = new.business_id;

    if not found then
      raise exception 'The product cost could not be found for this order item.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists snapshot_order_item_cost on public.order_items;
create trigger snapshot_order_item_cost
  before insert on public.order_items
  for each row execute function public.snapshot_order_item_cost();

comment on column public.products.cost_price is
  'Business-entered cost to acquire or produce one unit; NULL means not yet recorded.';

comment on column public.order_items.unit_cost is
  'Snapshot of product cost at order creation; NULL means cost was unknown at that time.';
