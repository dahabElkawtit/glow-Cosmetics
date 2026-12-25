create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  theme text not null default 'day' check (theme in ('day', 'night')),
  langue text not null default 'fr' check (langue in ('ar', 'fr', 'en')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  name_en text,
  name_ar text,
  slug text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  name_en text,
  name_ar text,
  logo_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_en text,
  name_ar text,
  description text not null default '',
  description_en text,
  description_ar text,
  price numeric(12,2) not null check (price >= 0),
  promo_price numeric(12,2) check (promo_price is null or (promo_price >= 0 and promo_price < price)),
  promo_ends_at timestamptz,
  category_id uuid references public.categories(id) on delete set null,
  brand_id uuid references public.brands(id) on delete set null,
  image_url text,
  image_urls text[] not null default '{}',
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  is_best_seller boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products add column if not exists image_urls text[] not null default '{}';
update public.products
set image_urls = array[image_url]
where coalesce(cardinality(image_urls), 0) = 0 and image_url is not null;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'delivered', 'cancelled')),
  total numeric(12,2) not null default 0 check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.cart (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  display_name text not null default 'Cliente Glow',
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, order_id, product_id)
);
alter table public.reviews add column if not exists order_id uuid references public.orders(id) on delete set null;
alter table public.reviews add column if not exists display_name text not null default 'Cliente Glow';
alter table public.reviews drop constraint if exists reviews_user_id_product_id_key;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'reviews_user_order_product_key'
      and conrelid = 'public.reviews'::regclass
  ) then
    alter table public.reviews
      add constraint reviews_user_order_product_key unique (user_id, order_id, product_id);
  end if;
end;
$$;
create index if not exists reviews_order_user_idx on public.reviews (order_id, user_id);

create table if not exists public.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  phone text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists products_active_created_idx on public.products (is_active, created_at desc);
create index if not exists orders_user_created_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_created_idx on public.orders (status, created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists cart_user_idx on public.cart (user_id);
create index if not exists favorites_user_idx on public.favorites (user_id);

insert into public.categories (name, name_en, name_ar, slug, sort_order) values
  ('Visage', 'Face', 'الوجه', 'visage', 1),
  ('Cheveux', 'Hair', 'الشعر', 'cheveux', 2),
  ('Maquillage', 'Makeup', 'المكياج', 'maquillage', 3),
  ('Parfum', 'Fragrance', 'العطور', 'parfum', 4),
  ('Corps', 'Body', 'الجسم', 'corps', 5)
on conflict (slug) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.ensure_my_profile()
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  auth_user auth.users%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Sign in is required to create a profile';
  end if;

  select *
  into auth_user
  from auth.users
  where id = auth.uid();

  if not found or auth_user.email_confirmed_at is null then
    raise exception 'A verified Auth user is required to create a profile';
  end if;

  insert into public.profiles (id, email, full_name)
  values (
    auth_user.id,
    coalesce(auth_user.email, ''),
    coalesce(auth_user.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
end;
$$;
revoke all on function public.ensure_my_profile() from public;
grant execute on function public.ensure_my_profile() to authenticated;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email_confirmed_at is null then
    return new;
  end if;
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
  set email = excluded.email, full_name = excluded.full_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.create_profile_for_new_user();
drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
after update of email, email_confirmed_at on auth.users
for each row execute function public.create_profile_for_new_user();

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and auth.uid() = old.id
     and new.role is distinct from old.role
     and not public.is_admin() then
    raise exception 'Only an administrator can change profile roles';
  end if;
  return new;
end;
$$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles
for each row execute function public.protect_profile_role();

create or replace function public.set_review_display_name()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  select coalesce(nullif(trim(full_name), ''), 'Cliente Glow')
  into new.display_name
  from public.profiles
  where id = new.user_id;
  new.display_name := coalesce(new.display_name, 'Cliente Glow');
  return new;
end;
$$;
drop trigger if exists set_review_display_name on public.reviews;
create trigger set_review_display_name before insert or update of user_id
on public.reviews for each row execute function public.set_review_display_name();

create or replace function public.set_order_item_price()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  item_product public.products%rowtype;
  parent_order public.orders%rowtype;
begin
  select * into item_product from public.products where id = new.product_id and is_active;
  if not found then raise exception 'Product is unavailable'; end if;
  select * into parent_order from public.orders where id = new.order_id;
  if not found or parent_order.status <> 'pending' then
    raise exception 'Items can only be added to a pending order';
  end if;
  if item_product.stock < new.quantity then
    raise exception 'Insufficient stock for % (available: %)', item_product.name, item_product.stock;
  end if;
  new.unit_price := case
    when item_product.promo_price is not null and (item_product.promo_ends_at is null or item_product.promo_ends_at > now())
    then item_product.promo_price else item_product.price
  end;
  return new;
end;
$$;
drop trigger if exists set_order_item_price on public.order_items;
create trigger set_order_item_price before insert or update of product_id, quantity
on public.order_items for each row execute function public.set_order_item_price();

create or replace function public.refresh_order_total()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  affected_order uuid;
begin
  affected_order := coalesce(new.order_id, old.order_id);
  update public.orders
  set total = coalesce((select sum(quantity * unit_price) from public.order_items where order_id = affected_order), 0)
  where id = affected_order;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
drop trigger if exists refresh_order_total on public.order_items;
create trigger refresh_order_total after insert or update or delete
on public.order_items for each row execute function public.refresh_order_total();

create or replace function public.decrease_stock_when_delivered()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  line record;
  changed_rows integer;
begin
  if old.status = 'delivered' and new.status <> 'delivered' then
    raise exception 'A delivered order cannot be reopened';
  end if;
  if new.status = 'delivered' and old.status <> 'delivered' then
    for line in
      select product_id, sum(quantity)::integer as quantity
      from public.order_items where order_id = new.id group by product_id
    loop
      update public.products
      set stock = stock - line.quantity, updated_at = now()
      where id = line.product_id and stock >= line.quantity;
      get diagnostics changed_rows = row_count;
      if changed_rows <> 1 then
        raise exception 'Insufficient stock for product %; delivery was not recorded', line.product_id;
      end if;
    end loop;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists decrease_stock_when_delivered on public.orders;
create trigger decrease_stock_when_delivered before update of status
on public.orders for each row execute function public.decrease_stock_when_delivered();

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

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.cart enable row level security;
alter table public.favorites enable row level security;
alter table public.reviews enable row level security;
alter table public.newsletter enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_admin());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
using (id = (select auth.uid()) or public.is_admin())
with check (id = (select auth.uid()) or public.is_admin());

drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select to anon, authenticated using (true);
drop policy if exists "categories admin manage" on public.categories;
create policy "categories admin manage" on public.categories for all to authenticated
using (public.is_admin()) with check (public.is_admin());
drop policy if exists "brands public read" on public.brands;
create policy "brands public read" on public.brands for select to anon, authenticated using (true);
drop policy if exists "brands admin manage" on public.brands;
create policy "brands admin manage" on public.brands for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "active products public read" on public.products;
create policy "active products public read" on public.products for select to anon, authenticated
using (is_active or public.is_admin());
drop policy if exists "products admin manage" on public.products;
create policy "products admin manage" on public.products for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "orders own or admin read" on public.orders;
create policy "orders own or admin read" on public.orders for select to authenticated
using (user_id = (select auth.uid()) or public.is_admin());
drop policy if exists "customer create own pending order" on public.orders;
create policy "customer create own pending order" on public.orders for insert to authenticated
with check (user_id = (select auth.uid()) and status = 'pending');
drop policy if exists "admin manage orders" on public.orders;
create policy "admin manage orders" on public.orders for update to authenticated
using (public.is_admin()) with check (public.is_admin());
drop policy if exists "customer cancel own pending order" on public.orders;
create policy "customer cancel own pending order" on public.orders for update to authenticated
using (user_id = (select auth.uid()) and status = 'pending')
with check (user_id = (select auth.uid()) and status = 'cancelled');

drop policy if exists "order items owner or admin read" on public.order_items;
create policy "order items owner or admin read" on public.order_items for select to authenticated
using (public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
drop policy if exists "customer add own order items" on public.order_items;
create policy "customer add own order items" on public.order_items for insert to authenticated
with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()) and o.status = 'pending'));
drop policy if exists "admin manage order items" on public.order_items;
create policy "admin manage order items" on public.order_items for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "cart own rows" on public.cart;
create policy "cart own rows" on public.cart for all to authenticated
using (user_id = (select auth.uid()) or public.is_admin())
with check (user_id = (select auth.uid()) or public.is_admin());
drop policy if exists "favorites own rows" on public.favorites;
create policy "favorites own rows" on public.favorites for all to authenticated
using (user_id = (select auth.uid()) or public.is_admin())
with check (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "approved reviews public read" on public.reviews;
create policy "approved reviews public read" on public.reviews for select to anon, authenticated
using (is_approved or user_id = (select auth.uid()) or public.is_admin());
drop policy if exists "customers create own reviews" on public.reviews;
create policy "customers create own reviews" on public.reviews for insert to authenticated
with check (
  user_id = (select auth.uid())
  and order_id is not null
  and exists (
    select 1
    from public.orders o
    join public.order_items oi on oi.order_id = o.id
    where o.id = reviews.order_id
      and o.user_id = (select auth.uid())
      and o.status = 'delivered'
      and oi.product_id = reviews.product_id
  )
);
drop policy if exists "admin manage reviews" on public.reviews;
create policy "admin manage reviews" on public.reviews for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public subscribe newsletter" on public.newsletter;
create policy "public subscribe newsletter" on public.newsletter for insert to anon, authenticated with check (true);
drop policy if exists "admin read newsletter" on public.newsletter;
create policy "admin read newsletter" on public.newsletter for select to authenticated using (public.is_admin());
drop policy if exists "public send contact messages" on public.messages;
create policy "public send contact messages" on public.messages for insert to anon, authenticated
with check (user_id is null or user_id = (select auth.uid()));
drop policy if exists "admin read contact messages" on public.messages;
create policy "admin read contact messages" on public.messages for select to authenticated using (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 5242880;
drop policy if exists "public read product images" on storage.objects;
create policy "public read product images" on storage.objects for select to anon, authenticated
using (bucket_id = 'products');
drop policy if exists "admin upload product images" on storage.objects;
create policy "admin upload product images" on storage.objects for insert to authenticated
with check (bucket_id = 'products' and public.is_admin());
drop policy if exists "admin update product images" on storage.objects;
create policy "admin update product images" on storage.objects for update to authenticated
using (bucket_id = 'products' and public.is_admin())
with check (bucket_id = 'products' and public.is_admin());
drop policy if exists "admin delete product images" on storage.objects;
create policy "admin delete product images" on storage.objects for delete to authenticated
using (bucket_id = 'products' and public.is_admin());

grant usage on schema public to anon, authenticated;
revoke all on public.profiles, public.categories, public.brands, public.products,
  public.orders, public.order_items, public.cart, public.favorites, public.reviews,
  public.newsletter, public.messages from anon, authenticated;
grant select on public.categories, public.brands, public.products to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, theme, langue) on public.profiles to authenticated;
grant select, insert, update, delete on public.products, public.categories, public.brands to authenticated;
grant select, update (status) on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select, insert, update, delete on public.cart, public.favorites to authenticated;
grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant insert on public.newsletter to anon, authenticated;
grant select on public.newsletter to authenticated;
grant insert on public.messages to anon, authenticated;
grant select on public.messages to authenticated;
revoke all on function public.place_order(text, text, text, text, jsonb) from public, anon;
grant execute on function public.place_order(text, text, text, text, jsonb) to authenticated;
revoke all on function public.add_to_cart(uuid) from public, anon, authenticated;
grant execute on function public.add_to_cart(uuid) to authenticated;
revoke all on function public.enforce_cart_stock() from public, anon, authenticated;
