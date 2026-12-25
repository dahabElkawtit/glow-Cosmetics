-- Run this migration once in the Supabase SQL Editor to enable atomic cart additions.
-- It is safe to re-run.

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
