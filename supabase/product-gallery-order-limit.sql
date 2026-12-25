-- Run this migration once in the Supabase SQL Editor.
-- Adds product photo galleries and enforces a maximum of two units per product per order.
-- Safe to re-run.

alter table public.products
  add column if not exists image_urls text[] not null default '{}';

update public.products
set image_urls = array[image_url]
where coalesce(cardinality(image_urls), 0) = 0 and image_url is not null;

create or replace function public.enforce_cart_stock()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  available_stock integer;
  product_active boolean;
begin
  select p.stock, p.is_active
  into available_stock, product_active
  from public.products p
  where p.id = new.product_id
  for update;

  if not found or not product_active then
    raise exception 'Product is unavailable';
  end if;
  if new.quantity > 2 then
    raise exception 'Maximum 2 units of a product per order';
  end if;
  if new.quantity > available_stock then
    raise exception 'Insufficient stock: % available', available_stock;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_cart_stock on public.cart;
create trigger enforce_cart_stock before insert or update of product_id, quantity
on public.cart for each row execute function public.enforce_cart_stock();

create or replace function public.add_to_cart(p_product_id uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  available_stock integer;
  product_active boolean;
  current_quantity integer;
  new_quantity integer;
begin
  if current_user_id is null then
    raise exception 'Sign in is required to add products to the cart';
  end if;

  select p.stock, p.is_active
  into available_stock, product_active
  from public.products p
  where p.id = p_product_id
  for update;

  if not found or not product_active or available_stock < 1 then
    raise exception 'Product is unavailable';
  end if;

  select c.quantity
  into current_quantity
  from public.cart c
  where c.user_id = current_user_id and c.product_id = p_product_id;

  if coalesce(current_quantity, 0) >= 2 then
    raise exception 'Maximum 2 units of a product per order';
  end if;
  if coalesce(current_quantity, 0) >= available_stock then
    raise exception 'Insufficient stock: % available', available_stock;
  end if;

  new_quantity := coalesce(current_quantity, 0) + 1;
  insert into public.cart (user_id, product_id, quantity)
  values (current_user_id, p_product_id, new_quantity)
  on conflict (user_id, product_id)
  do update set quantity = excluded.quantity;

  return new_quantity;
end;
$$;

revoke all on function public.add_to_cart(uuid) from public, anon, authenticated;
grant execute on function public.add_to_cart(uuid) to authenticated;
revoke all on function public.enforce_cart_stock() from public, anon, authenticated;

create or replace function public.place_order(
  p_customer_name text,
  p_phone text,
  p_city text,
  p_address text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  created_order_id uuid;
  item jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in is required to place an order'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'An order must contain at least one product';
  end if;
  if length(trim(coalesce(p_customer_name, ''))) < 2
     or length(trim(coalesce(p_phone, ''))) < 5
     or length(trim(coalesce(p_city, ''))) < 2
     or length(trim(coalesce(p_address, ''))) < 5 then
    raise exception 'Delivery contact details are incomplete';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_items) as entry(value)
    where jsonb_typeof(entry.value) <> 'object'
      or coalesce(entry.value ->> 'quantity', '') !~ '^[0-9]+$'
      or coalesce(entry.value ->> 'product_id', '') !~ '^[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}$'
  ) then
    raise exception 'Order items must contain valid product IDs and whole-number quantities';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_items) as entry(value)
    where (entry.value ->> 'quantity')::integer < 1
  ) then
    raise exception 'Order quantities must be positive';
  end if;
  if exists (
    select 1
    from (
      select (entry.value ->> 'product_id')::uuid as product_id,
        sum((entry.value ->> 'quantity')::integer) as total_quantity
      from jsonb_array_elements(p_items) as entry(value)
      group by (entry.value ->> 'product_id')::uuid
    ) as requested
    where requested.total_quantity > 2
  ) then
    raise exception 'Maximum 2 units of each product per order';
  end if;

  insert into public.orders (user_id, customer_name, phone, city, address, status, total)
  values (auth.uid(), p_customer_name, p_phone, p_city, p_address, 'pending', 0)
  returning id into created_order_id;

  for item in select value from jsonb_array_elements(p_items)
  loop
    insert into public.order_items (order_id, product_id, quantity, unit_price)
    values (
      created_order_id,
      (item ->> 'product_id')::uuid,
      (item ->> 'quantity')::integer,
      0
    );
  end loop;
  return created_order_id;
end;
$$;

revoke all on function public.place_order(text, text, text, text, jsonb) from public, anon;
grant execute on function public.place_order(text, text, text, text, jsonb) to authenticated;
