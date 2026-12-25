-- Glow Cosmetics seed data
-- Execute this file after schema.sql in Supabase SQL Editor.
-- Safe to execute multiple times.

insert into public.categories (name, name_en, name_ar, slug, sort_order)
values
  ('Visage', 'Face', 'الوجه', 'visage', 1),
  ('Cheveux', 'Hair', 'الشعر', 'cheveux', 2),
  ('Maquillage', 'Makeup', 'المكياج', 'maquillage', 3),
  ('Parfum', 'Fragrance', 'العطور', 'parfum', 4),
  ('Corps', 'Body', 'الجسم', 'corps', 5),
  ('Accessoires', 'Accessories', 'إكسسوارات', 'accessoires', 6),
  ('Soins solaires', 'Sun care', 'العناية من الشمس', 'solaire', 7),
  ('Bain et douche', 'Bath and shower', 'الاستحمام', 'bain-douche', 8),
  ('Ongles', 'Nails', 'الأظافر', 'ongles', 9),
  ('Coffrets', 'Gift sets', 'مجموعات', 'coffrets', 10)
on conflict (slug) do update set
  name = excluded.name,
  name_en = excluded.name_en,
  name_ar = excluded.name_ar,
  sort_order = excluded.sort_order;

insert into public.brands (name, name_en, name_ar)
values
  ('Glow Ritual', 'Glow Ritual', 'غلَو ريتشوال'),
  ('Petal Beauty', 'Petal Beauty', 'بيتَل بيوتي'),
  ('Silk Skin', 'Silk Skin', 'سلك سكين'),
  ('Rose Atelier', 'Rose Atelier', 'روز أتلييه'),
  ('Velvet Muse', 'Velvet Muse', 'فلفيت ميوز'),
  ('Dew and Glow', 'Dew and Glow', 'ديو أند غلو'),
  ('Lune Botanique', 'Botanical Moon', 'لون بوتانيك'),
  ('Nectar Studio', 'Nectar Studio', 'نيكتار ستوديو'),
  ('Maison Pétale', 'Petal House', 'ميزون بيتال'),
  ('Pure Éclat', 'Pure Radiance', 'بيور إيكلا')
on conflict (name) do update set
  name_en = excluded.name_en,
  name_ar = excluded.name_ar;

insert into public.products (
  name, name_en, name_ar,
  description, description_en, description_ar,
  price, promo_price, promo_ends_at,
  category_id, brand_id, stock,
  is_active, is_best_seller
)
select
  seed.name,
  seed.name_en,
  seed.name_ar,
  seed.description,
  seed.description_en,
  seed.description_ar,
  seed.price,
  seed.promo_price,
  case when seed.promo_price is not null then now() + interval '14 days' else null end,
  c.id,
  b.id,
  seed.stock,
  true,
  seed.is_best_seller
from (
  values
    ('Masque Argile Rose', 'Rose Clay Mask', 'قناع الطين الوردي',
     'Un masque d’argile rose doux qui laisse la peau nette et lumineuse.',
     'A gentle pink clay mask that leaves skin clean and luminous.',
     'قناع طيني وردي لطيف يمنح البشرة نقاءً وإشراقاً.', 95.00, 79.00, 20, 'visage', 'Glow Ritual', true),
    ('Sérum Éclat Vitaminé', 'Vitamin Glow Serum', 'سيروم توهج بالفيتامينات',
     'Un sérum éclat avec une texture légère pour une peau fraîche chaque matin.',
     'A brightening serum with a light texture for fresh skin every morning.',
     'سيروم مضيء بتركيبة خفيفة لبشرة منتعشة كل صباح.', 160.00, 129.00, 18, 'visage', 'Silk Skin', true),
    ('Crème Hydra Rose', 'Rose Hydra Cream', 'كريم الورد المرطب',
     'Une crème hydratante rose à la texture confortable pour visage et cou.',
     'A comfortable rose moisturiser for the face and neck.',
     'كريم مرطب بالورد بملمس مريح للوجه والرقبة.', 185.00, 149.00, 12, 'visage', 'Rose Atelier', true),
    ('Huile Démaquillante Douce', 'Gentle Cleansing Oil', 'زيت تنظيف لطيف',
     'Une huile fondante qui élimine maquillage et impuretés sans dessécher.',
     'A melting cleansing oil that removes makeup and impurities without drying.',
     'زيت تنظيف يزيل المكياج والشوائب دون تجفيف البشرة.', 140.00, null, 9, 'visage', 'Petal Beauty', false),
    ('Patchs Yeux Pétale', 'Petal Eye Patches', 'لاصقات العين الورودية',
     'Des patchs frais qui apaisent le contour des yeux fatigués.',
     'Fresh patches that soothe the delicate under-eye area.',
     'لاصقات منعشة تهدئ منطقة تحت العين المتعبة.', 75.00, 59.00, 4, 'visage', 'Petal Beauty', false),
    ('Shampooing Douceur Fleur', 'Floral Softness Shampoo', 'شامبو نعومة الزهور',
     'Un shampooing doux pour cheveux délicats et parfum floral léger.',
     'A gentle shampoo for delicate hair with a soft floral scent.',
     'شامبو لطيف للشعر الحساس برائحة زهرية خفيفة.', 120.00, 99.00, 16, 'cheveux', 'Glow Ritual', true),
    ('Masque Soie Cheveux', 'Silk Hair Mask', 'قناع الحرير للشعر',
     'Un soin nourrissant qui améliore la douceur et la brillance.',
     'A nourishing treatment that improves softness and shine.',
     'علاج مغذٍ يحسن نعومة الشعر ولمعانه.', 165.00, null, 7, 'cheveux', 'Silk Skin', false),
    ('Huile Nutritive Cheveux', 'Nourishing Hair Oil', 'زيت مغذٍ للشعر',
     'Une huile légère qui nourrit les longueurs sans effet lourd.',
     'A lightweight oil that nourishes lengths without heaviness.',
     'زيت خفيف يغذي أطراف الشعر دون ثقله.', 145.00, 119.00, 3, 'cheveux', 'Velvet Muse', false),
    ('Rouge à Lèvres Velours', 'Velvet Lipstick', 'أحمر شفاه مخملي',
     'Une texture crémeuse et pigmentée avec une belle couleur rose.',
     'A creamy, pigmented texture with a beautiful rose tone.',
     'تركيبة كريمية وصبغة زاهية بلون وردي جميل.', 85.00, 69.00, 22, 'maquillage', 'Velvet Muse', true),
    ('Gloss Brillance Nude', 'Nude Shine Gloss', 'ملمع شفاه نيود',
     'Un gloss transparent et brillant pour un effet naturel.',
     'A clear, luminous gloss for a natural finish.',
     'ملمع شفاه شفاف ولامع لمظهر طبيعي.', 90.00, null, 14, 'maquillage', 'Petal Beauty', false),
    ('Palette Rose Essentielle', 'Essential Rose Palette', 'لوحة ظلال وردية',
     'Six teintes rosées matte et nacrées pour jour comme pour soir.',
     'Six matte and shimmer rose tones for day and night.',
     'ست درجات وردية مطفية ولمعة للاستخدام نهاراً أو مساءً.', 220.00, 179.00, 11, 'maquillage', 'Rose Atelier', true),
    ('Mascara Volume Soie', 'Silk Volume Mascara', 'ماسكارا حجم حريري',
     'Une formule qui allonge les cils tout en offrant du volume.',
     'A formula that adds length and volume with soft definition.',
     'تركيبة تمنح الرموش طولاً وحجماً بتعريف ناعم.', 105.00, null, 8, 'maquillage', 'Glow Ritual', false),
    ('Brume Pétale 50 ml', 'Petal Mist 50 ml', 'رذاذ بتال ٥٠ مل',
     'Une brume florale légère aux notes de rose et fleur blanche.',
     'A light floral mist with rose and white flower notes.',
     'رذاذ زهري خفيف بنفحات الورد والزهور البيضاء.', 210.00, 175.00, 15, 'parfum', 'Petal Beauty', true),
    ('Eau de Parfum Velours', 'Velvet Eau de Parfum', 'عطر فلفيت',
     'Un parfum féminin aux accords boisés doux et vanille.',
     'A feminine fragrance with soft woody and vanilla notes.',
     'عطر نسائي بنفحات خشبية ناعمة وفانيليا.', 320.00, null, 6, 'parfum', 'Velvet Muse', false),
    ('Crème Corps Fleur Blanche', 'White Flower Body Cream', 'كريم جسم الزهرة البيضاء',
     'Une crème corporelle onctueuse qui hydrate et parfume délicatement.',
     'A rich body cream that moisturises and softly perfumes.',
     'كريم جسم غني يرطب ويراعى برائحة ناعمة.', 150.00, 125.00, 10, 'corps', 'Rose Atelier', true),
    ('Lait Corps Hydra', 'Hydra Body Lotion', 'حليب مرطب للجسم',
     'Un lait hydratant quotidien à absorption rapide.',
     'A fast-absorbing daily body lotion.',
     'حليب مرطب يومي سريع الامتصاص.', 130.00, null, 13, 'corps', 'Silk Skin', false),
    ('Gommage Corps Rose', 'Rose Body Scrub', 'مقشر جسم بالورد',
     'Un gommage doux qui laisse une peau lisse et satinée.',
     'A gentle scrub that leaves skin smooth and satin-soft.',
     'مقشر لطيف يترك البشرة ناعمة وحريرية.', 115.00, 89.00, 5, 'corps', 'Glow Ritual', false),
    ('Baume Lèvres Rose', 'Rose Lip Balm', 'مرطب شفاه بالورد',
     'Un baume nourrissant et parfumé pour les lèvres sèches.',
     'A nourishing scented balm for dry lips.',
     'مرطب مغذٍ ومعتني به للشفتين الجافتين.', 45.00, null, 25, 'maquillage', 'Rose Atelier', false),
    ('Coffret Rituel Visage', 'Face Ritual Set', 'طقم طقوس الوجه',
     'Un coffret visage complet pour nettoyer, hydrater et illuminer.',
     'A complete face set to cleanse, hydrate and illuminate.',
     'طقم وجه متكامل لتنظيف وترطيب وإشراق البشرة.', 380.00, 299.00, 5, 'visage', 'Glow Ritual', true),
    ('Bougie Beauté Rose', 'Rose Beauty Candle', 'شمعة الجمال الوردية',
     'Une bougie parfumée rose pour une ambiance douce et relaxante.',
     'A rose-scented candle for a soft, relaxing mood.',
     'شمعة برائحة الورد لأجواء هادئة ومريحة.', 170.00, null, 2, 'corps', 'Petal Beauty', false),
    ('Bandeau Soin Doux', 'Soft Skincare Headband', 'عصابة رأس ناعمة للعناية',
     'Un bandeau doux et pratique pour garder les cheveux pendant les soins.',
     'A soft, practical headband to keep hair away during skincare.',
     'عصابة رأس ناعمة وعملية لإبعاد الشعر أثناء العناية.', 55.00, null, 18, 'accessoires', 'Dew and Glow', false),
    ('Crème Solaire Visage SPF 50', 'Face Sunscreen SPF 50', 'كريم واقي شمس للوجه SPF 50',
     'Une protection solaire légère adaptée au visage au quotidien.',
     'Lightweight daily sun protection made for the face.',
     'حماية شمسية خفيفة للوجه للاستخدام اليومي.', 135.00, 115.00, 14, 'solaire', 'Pure Éclat', true),
    ('Gel Douche Fleur de Coton', 'Cotton Flower Shower Gel', 'جل استحمام بزهرة القطن',
     'Un gel douche doux au parfum frais de fleur de coton.',
     'A gentle shower gel with a fresh cotton flower scent.',
     'جل استحمام لطيف برائحة زهرة القطن المنعشة.', 68.00, null, 20, 'bain-douche', 'Nectar Studio', false),
    ('Soin Fortifiant des Ongles', 'Nail Strengthening Treatment', 'علاج مقوي للأظافر',
     'Un soin transparent pour aider à protéger les ongles fragiles.',
     'A clear treatment to help protect fragile nails.',
     'علاج شفاف للمساعدة على حماية الأظافر الضعيفة.', 72.00, null, 11, 'ongles', 'Lune Botanique', false),
    ('Coffret Découverte Beauté', 'Beauty Discovery Gift Set', 'علبة اكتشاف الجمال',
     'Un assortiment de petits essentiels beauté à offrir ou à découvrir.',
     'A selection of little beauty essentials to gift or explore.',
     'مجموعة من أساسيات الجمال الصغيرة للإهداء أو التجربة.', 245.00, 219.00, 8, 'coffrets', 'Maison Pétale', true)
) as seed(
  name, name_en, name_ar,
  description, description_en, description_ar,
  price, promo_price, stock,
  category_slug, brand_name, is_best_seller
)
join public.categories c on c.slug = seed.category_slug
join public.brands b on b.name = seed.brand_name
where not exists (
  select 1
  from public.products p
  where p.name = seed.name
);

-- Ten newsletter samples.
insert into public.newsletter (email)
values
  ('demo1@glowcosmetics.ma'),
  ('demo2@glowcosmetics.ma'),
  ('demo3@glowcosmetics.ma'),
  ('demo4@glowcosmetics.ma'),
  ('demo5@glowcosmetics.ma'),
  ('demo6@glowcosmetics.ma'),
  ('demo7@glowcosmetics.ma'),
  ('demo8@glowcosmetics.ma'),
  ('demo9@glowcosmetics.ma'),
  ('demo10@glowcosmetics.ma')
on conflict (email) do nothing;

-- Ten contact-message samples.
insert into public.messages (user_id, name, email, phone, message)
select null, seed.name, seed.email, seed.phone, seed.message
from (
  values
    ('Demo Client One', 'demo1@glowcosmetics.ma', '+212600000001', 'Bonjour, pouvez-vous me conseiller un soin hydratant ?'),
    ('Demo Client Two', 'demo2@glowcosmetics.ma', '+212600000002', 'Quels sont vos délais de livraison ?'),
    ('Demo Client Three', 'demo3@glowcosmetics.ma', '+212600000003', 'Ce produit convient-il aux peaux sensibles ?'),
    ('Demo Client Four', 'demo4@glowcosmetics.ma', '+212600000004', 'Avez-vous des coffrets cadeaux ?'),
    ('Demo Client Five', 'demo5@glowcosmetics.ma', '+212600000005', 'Comment utiliser le sérum au quotidien ?'),
    ('Demo Client Six', 'demo6@glowcosmetics.ma', '+212600000006', 'La livraison est-elle disponible à Fès ?'),
    ('Demo Client Seven', 'demo7@glowcosmetics.ma', '+212600000007', 'Quand la promotion se termine-t-elle ?'),
    ('Demo Client Eight', 'demo8@glowcosmetics.ma', '+212600000008', 'Le parfum existe-t-il en petit format ?'),
    ('Demo Client Nine', 'demo9@glowcosmetics.ma', '+212600000009', 'Quels sont les ingrédients de la crème ?'),
    ('Demo Client Ten', 'demo10@glowcosmetics.ma', '+212600000010', 'Puis-je modifier mon adresse après la commande ?')
) as seed(name, email, phone, message)
where not exists (
  select 1 from public.messages m
  where m.email = seed.email and m.message = seed.message
);

-- Create profiles only for real, email-confirmed Supabase Auth users.
-- Missing Auth users are never fabricated, and existing admin roles are preserved.
insert into public.profiles (id, email, full_name)
select
  u.id,
  coalesce(u.email, ''),
  coalesce(u.raw_user_meta_data ->> 'full_name', '')
from auth.users u
where u.email_confirmed_at is not null
on conflict (id) do nothing;

do $$
declare
  confirmed_auth_users integer;
  available_profiles integer;
begin
  select count(*) into confirmed_auth_users
  from auth.users
  where email_confirmed_at is not null;

  select count(*) into available_profiles
  from public.profiles;

  raise notice 'Confirmed Auth users: %, profiles: %.', confirmed_auth_users, available_profiles;
  if confirmed_auth_users < 10 then
    raise notice 'At least % more confirmed Supabase Auth accounts are needed to have ten profile rows. Do not insert profiles without matching Auth users.', 10 - confirmed_auth_users;
  end if;
end;
$$;

-- Customer-owned demo rows use an existing customer profile when available.
-- If the database has no customer profile, use the existing profile only for
-- clearly marked demo rows so the empty tables can still be tested.
do $$
declare
  demo_user_id uuid;
  seed_order record;
  demo_product_id uuid;
  demo_unit_price numeric(12,2);
  demo_order_id uuid;
begin
  select p.id
  into demo_user_id
  from public.profiles p
  where p.role = 'customer'
  order by p.created_at
  limit 1;

  if demo_user_id is null then
    select p.id
    into demo_user_id
    from public.profiles p
    order by p.created_at
    limit 1;
    if demo_user_id is not null then
      raise notice 'No customer profile exists; adding clearly marked demo rows to the existing profile.';
    end if;
  end if;

  if demo_user_id is null then
    raise notice 'Demo cart/favorites/reviews/orders skipped: create and verify a Supabase Auth user first.';
    return;
  end if;

  insert into public.cart (user_id, product_id, quantity)
  select demo_user_id, p.id, 1
  from public.products p
  where p.name in (
    'Masque Argile Rose',
    'Sérum Éclat Vitaminé',
    'Crème Hydra Rose',
    'Huile Démaquillante Douce',
    'Shampooing Douceur Fleur',
    'Masque Soie Cheveux',
    'Rouge à Lèvres Velours',
    'Palette Rose Essentielle',
    'Gloss Brillance Nude',
    'Baume Lèvres Rose'
  )
    and p.is_active
    and p.stock > 0
  on conflict (user_id, product_id) do nothing;

  insert into public.favorites (user_id, product_id)
  select demo_user_id, p.id
  from public.products p
  where p.name in (
    'Masque Argile Rose',
    'Sérum Éclat Vitaminé',
    'Crème Hydra Rose',
    'Huile Démaquillante Douce',
    'Shampooing Douceur Fleur',
    'Masque Soie Cheveux',
    'Rouge à Lèvres Velours',
    'Palette Rose Essentielle',
    'Gloss Brillance Nude',
    'Baume Lèvres Rose'
  )
    and p.is_active
  on conflict (user_id, product_id) do nothing;

  for seed_order in
    select *
    from (
      values
        ('GLOW_DEMO_STATS_TODAY', 0, 'Sérum Éclat Vitaminé', 1, 'delivered'),
        ('GLOW_DEMO_STATS_YESTERDAY', 1, 'Masque Argile Rose', 2, 'delivered'),
        ('GLOW_DEMO_STATS_WEEK', 7, 'Crème Hydra Rose', 1, 'delivered'),
        ('GLOW_DEMO_STATS_MONTH', 24, 'Palette Rose Essentielle', 1, 'delivered'),
        ('GLOW_DEMO_STATS_45_DAYS', 45, 'Shampooing Douceur Fleur', 1, 'delivered'),
        ('GLOW_DEMO_STATS_95_DAYS', 95, 'Rouge à Lèvres Velours', 2, 'delivered'),
        ('GLOW_DEMO_STATS_210_DAYS', 210, 'Brume Pétale 50 ml', 1, 'delivered'),
        ('GLOW_DEMO_STATS_300_DAYS', 300, 'Crème Corps Fleur Blanche', 1, 'delivered'),
        ('GLOW_DEMO_STATS_365_DAYS', 365, 'Huile Démaquillante Douce', 1, 'delivered'),
        ('GLOW_DEMO_STATS_500_DAYS', 500, 'Coffret Découverte Beauté', 1, 'delivered'),
        ('GLOW_DEMO_STATUS_CONFIRMED', 0, 'Lait Corps Hydra', 1, 'confirmed'),
        ('GLOW_DEMO_STATUS_CONFIRMED_OLD', 15, 'Gommage Corps Rose', 1, 'confirmed'),
        ('GLOW_DEMO_STATUS_PENDING', 0, 'Baume Lèvres Rose', 1, 'pending'),
        ('GLOW_DEMO_STATUS_CANCELLED', 1, 'Gloss Brillance Nude', 1, 'cancelled')
    ) as demo(marker, days_ago, product_name, quantity, order_status)
  loop
    select o.id
    into demo_order_id
    from public.orders o
    where o.user_id = demo_user_id
      and o.address = seed_order.marker
    limit 1;

    if demo_order_id is not null then
      if not exists (
        select 1 from public.order_items oi where oi.order_id = demo_order_id
      ) then
        update public.orders
        set status = 'pending'
        where id = demo_order_id and status <> 'pending';

        insert into public.order_items (order_id, product_id, quantity, unit_price)
        select demo_order_id, p.id, seed_order.quantity, p.price
        from public.products p
        where p.name = seed_order.product_name;
      end if;

      update public.orders
      set status = seed_order.order_status
      where id = demo_order_id
        and status is distinct from seed_order.order_status;
      demo_order_id := null;
      continue;
    end if;

    select p.id, p.price
    into demo_product_id, demo_unit_price
    from public.products p
    where p.name = seed_order.product_name
    limit 1;

    if demo_product_id is null then
      raise notice 'Demo order skipped; product not found: %', seed_order.product_name;
      continue;
    end if;

    insert into public.orders (
      user_id, customer_name, phone, city, address, status, total, created_at, updated_at
    )
    values (
      demo_user_id,
      'DEMO TEST - NE PAS LIVRER',
      '+212600000099',
      'Ville de test',
      seed_order.marker,
      'pending',
      0,
      now() - make_interval(days => seed_order.days_ago),
      now() - make_interval(days => seed_order.days_ago)
    )
    returning id into demo_order_id;

    insert into public.order_items (order_id, product_id, quantity, unit_price)
    values (demo_order_id, demo_product_id, seed_order.quantity, demo_unit_price);

    update public.orders
    set status = seed_order.order_status
    where id = demo_order_id;
  end loop;

  insert into public.reviews (user_id, order_id, product_id, rating, comment, is_approved)
  select
    demo_user_id,
    o.id,
    oi.product_id,
    seed.rating,
    seed.comment,
    true
  from (
    values
      ('GLOW_DEMO_STATS_TODAY', 5, 'DEMO REVIEW: Sérum agréable, facile à appliquer.'),
      ('GLOW_DEMO_STATS_YESTERDAY', 5, 'DEMO REVIEW: Texture douce, ma peau est plus nette.'),
      ('GLOW_DEMO_STATS_WEEK', 4, 'DEMO REVIEW: Bonne hydratation et parfum délicat.'),
      ('GLOW_DEMO_STATS_MONTH', 5, 'DEMO REVIEW: Les teintes sont faciles à porter.'),
      ('GLOW_DEMO_STATS_45_DAYS', 4, 'DEMO REVIEW: Mes cheveux sont doux après le lavage.'),
      ('GLOW_DEMO_STATS_95_DAYS', 4, 'DEMO REVIEW: Belle couleur et texture confortable.'),
      ('GLOW_DEMO_STATS_210_DAYS', 4, 'DEMO REVIEW: Parfum doux et élégant.'),
      ('GLOW_DEMO_STATS_300_DAYS', 5, 'DEMO REVIEW: Hydrate bien et sent très bon.'),
      ('GLOW_DEMO_STATS_365_DAYS', 5, 'DEMO REVIEW: Nettoie bien sans laisser la peau sèche.'),
      ('GLOW_DEMO_STATS_500_DAYS', 5, 'DEMO REVIEW: Un joli coffret avec une sélection utile.')
  ) as seed(marker, rating, comment)
  join public.orders o on o.address = seed.marker
    and o.user_id = demo_user_id
    and o.status = 'delivered'
  join public.order_items oi on oi.order_id = o.id
  on conflict (user_id, order_id, product_id) do nothing;

  update public.reviews
  set display_name = 'Cliente de démonstration'
  where user_id = demo_user_id
    and comment like 'DEMO REVIEW:%';
end;
$$;

-- Static tables receive at least ten demo rows. For profiles, the count depends on
-- confirmed Auth users; user-owned demo rows use the existing profile selected above.
