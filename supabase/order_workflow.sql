-- MERIDIAN order workflow: atomic order creation, status updates and inventory deduction.
-- Run this file once in the Supabase SQL Editor.

create or replace function public.create_order_with_item(
  p_business_id uuid,
  p_customer_name text,
  p_product_id uuid,
  p_quantity integer,
  p_status text default 'awaiting_payment',
  p_delivery_fee numeric default 0
)
returns table(order_id uuid, order_number text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_customer_id uuid;
  v_product public.products%rowtype;
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(12,2);
  v_deduct_now boolean;
begin
  if auth.uid() is null or not public.is_business_member(p_business_id) then
    raise exception 'You do not have access to this business.';
  end if;
  if length(trim(coalesce(p_customer_name,''))) not between 1 and 160 then
    raise exception 'Enter a valid customer name.';
  end if;
  if p_quantity is null or p_quantity < 1 then
    raise exception 'Quantity must be at least 1.';
  end if;
  if p_status not in ('awaiting_payment','processing') then
    raise exception 'New orders must be awaiting payment or processing.';
  end if;
  if p_delivery_fee is null or p_delivery_fee < 0 then
    raise exception 'Delivery fee cannot be negative.';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id and business_id = p_business_id and is_active = true
  for update;
  if not found then raise exception 'That product could not be found in this workspace.'; end if;

  v_deduct_now := p_status in ('processing');
  if v_deduct_now then
    update public.products
    set stock_quantity = stock_quantity - p_quantity
    where id = p_product_id and business_id = p_business_id and stock_quantity >= p_quantity;
    if not found then raise exception 'Not enough stock available for this order.'; end if;
  end if;

  select id into v_customer_id
  from public.customers
  where business_id = p_business_id and lower(full_name) = lower(trim(p_customer_name))
  order by created_at asc limit 1;
  if v_customer_id is null then
    insert into public.customers(business_id,full_name)
    values(p_business_id,trim(p_customer_name))
    returning id into v_customer_id;
  end if;

  v_subtotal := v_product.price * p_quantity;
  v_order_number := 'MRD-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  insert into public.orders(business_id,customer_id,order_number,status,payment_status,currency_code,subtotal,delivery_fee,total)
  values(p_business_id,v_customer_id,v_order_number,p_status,'unpaid','KES',v_subtotal,p_delivery_fee,v_subtotal+p_delivery_fee)
  returning id into v_order_id;

  insert into public.order_items(business_id,order_id,product_id,product_name,variant,quantity,unit_price)
  values(p_business_id,v_order_id,p_product_id,v_product.name,v_product.variant,p_quantity,v_product.price);

  return query select v_order_id,v_order_number;
end;
$$;

create or replace function public.update_order_status(
  p_business_id uuid,
  p_order_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_was_reserved boolean;
  v_will_reserve boolean;
begin
  if auth.uid() is null or not public.is_business_member(p_business_id) then
    raise exception 'You do not have access to this business.';
  end if;
  if p_status not in ('awaiting_payment','processing','ready_to_ship','shipped','delivered','cancelled') then
    raise exception 'Invalid order status.';
  end if;

  select * into v_order from public.orders
  where id=p_order_id and business_id=p_business_id for update;
  if not found then raise exception 'Order not found.'; end if;

  v_was_reserved := v_order.status in ('processing','ready_to_ship','shipped','delivered');
  v_will_reserve := p_status in ('processing','ready_to_ship','shipped','delivered');

  if not v_was_reserved and v_will_reserve then
    for v_item in select product_id,quantity from public.order_items
      where business_id=p_business_id and order_id=p_order_id and product_id is not null
    loop
      update public.products set stock_quantity=stock_quantity-v_item.quantity
      where id=v_item.product_id and business_id=p_business_id and stock_quantity>=v_item.quantity;
      if not found then raise exception 'Not enough stock to confirm this order. Check inventory first.'; end if;
    end loop;
  elsif v_was_reserved and not v_will_reserve then
    for v_item in select product_id,quantity from public.order_items
      where business_id=p_business_id and order_id=p_order_id and product_id is not null
    loop
      update public.products set stock_quantity=stock_quantity+v_item.quantity
      where id=v_item.product_id and business_id=p_business_id;
    end loop;
  end if;

  update public.orders set status=p_status where id=p_order_id and business_id=p_business_id;
end;
$$;

revoke all on function public.create_order_with_item(uuid,text,uuid,integer,text,numeric) from public;
revoke all on function public.update_order_status(uuid,uuid,text) from public;
grant execute on function public.create_order_with_item(uuid,text,uuid,integer,text,numeric) to authenticated;
grant execute on function public.update_order_status(uuid,uuid,text) to authenticated;
