-- Run once in Supabase SQL Editor to enable reviews for delivered order items.
-- Safe to run again.

alter table public.reviews
  add column if not exists order_id uuid references public.orders(id) on delete set null;

alter table public.reviews
  drop constraint if exists reviews_user_id_product_id_key;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'reviews_user_order_product_key'
      and conrelid = 'public.reviews'::regclass
  ) then
    alter table public.reviews
      add constraint reviews_user_order_product_key
      unique (user_id, order_id, product_id);
  end if;
end;
$$;

create index if not exists reviews_order_user_idx
  on public.reviews (order_id, user_id);

drop policy if exists "customers create own reviews" on public.reviews;
create policy "customers create own reviews"
on public.reviews
for insert
to authenticated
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
