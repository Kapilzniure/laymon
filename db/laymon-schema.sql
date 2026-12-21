-- ============================================================================
-- LAYMON (@laymon.clo, Made in Nepal) — Production PostgreSQL / Supabase Schema
-- Ported & upgraded from PG Hub Retail OS architecture
-- Run this SQL in your Supabase SQL Editor or via psql.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ─── 1. Staff & Admin Profiles (linked to auth.users) ───────────────────────
create table if not exists public.laymon_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'customer' check (role in ('owner', 'admin', 'manager', 'staff', 'content', 'customer')),
  status text not null default 'active' check (status in ('active', 'invited', 'inactive')),
  permissions text[] not null default array[]::text[],
  avatar_url text,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Helper function to check admin/staff privileges in RLS policies
create or replace function public.laymon_is_staff()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
    from public.laymon_profiles
    where id = auth.uid()
      and status = 'active'
      and role in ('owner', 'admin', 'manager', 'staff', 'content')
  );
$$;

create or replace function public.laymon_is_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
    from public.laymon_profiles
    where id = auth.uid()
      and status = 'active'
      and role in ('owner', 'admin', 'manager')
  );
$$;

-- ─── 2. Warehouses / Retail Locations ───────────────────────────────────────
create table if not exists public.laymon_warehouses (
  id text primary key,
  code text not null unique,
  name text not null,
  type text not null check (type in ('Flagship Store', 'Distribution Center', 'Reserve Vault')),
  city text not null,
  capacity_pct integer not null default 50 check (capacity_pct between 0 and 100),
  rfid_active boolean not null default false,
  manager text not null,
  created_at timestamptz not null default now()
);

-- ─── 3. Products Catalog ────────────────────────────────────────────────────
create table if not exists public.laymon_products (
  id text primary key,
  name text not null,
  short_name text not null,
  category text not null,
  color text not null,
  color_code text not null default '#141417',
  image_url text not null,
  rail_image_url text not null,
  model_image_url text not null,
  macro_image_url text not null,
  price integer not null check (price > 0),
  compare_at integer check (compare_at is null or compare_at >= price),
  gsm integer not null default 0 check (gsm >= 0),
  badge text not null default 'NEW',
  drop_number integer not null default 4 check (drop_number >= 1),
  fit_profile text not null default 'Boxy',
  fit_note text not null default '',
  description text not null default '',
  swatch_group text not null,
  womenswear boolean not null default false,
  on_chrome_rail boolean not null default false,
  featured_in_grid boolean not null default true,
  active boolean not null default true,
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── 4. Product Variants (Size x Colorway SKU + Multi-location Stock) ───────
create table if not exists public.laymon_product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.laymon_products(id) on delete cascade,
  size text not null check (size in ('XS', 'S', 'M', 'L', 'XL', 'XXL')),
  sku text not null unique,
  stock_qty integer not null default 0 check (stock_qty >= 0),
  warehouse_qty integer not null default 0 check (warehouse_qty >= 0),
  store_qty integer not null default 0 check (store_qty >= 0),
  incoming_qty integer not null default 0 check (incoming_qty >= 0),
  low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default now(),
  unique (product_id, size)
);

-- ─── 5. Stock Movement Audit Log ────────────────────────────────────────────
create table if not exists public.laymon_stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.laymon_products(id) on delete cascade,
  size text not null,
  sku text not null,
  delta integer not null,
  movement_type text not null check (movement_type in ('order', 'pos', 'restock', 'return', 'cancel_restock', 'adjustment', 'transfer')),
  warehouse_id text references public.laymon_warehouses(id),
  reference_id text,
  note text not null default '',
  actor_email text,
  created_at timestamptz not null default now()
);

-- ─── 6. Customers CRM ───────────────────────────────────────────────────────
create table if not exists public.laymon_customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null unique check (phone ~ '^\+977[9][678][0-9]{8}$'),
  handle text,
  email text,
  city text not null default 'Kathmandu',
  landmark text,
  channel text not null default 'web' check (channel in ('web', 'instagram', 'tiktok', 'whatsapp', 'pos')),
  orders_count integer not null default 0 check (orders_count >= 0),
  total_spent integer not null default 0 check (total_spent >= 0),
  loyalty_points integer not null default 0 check (loyalty_points >= 0),
  loyalty_tier text not null default 'Silver' check (loyalty_tier in ('Silver', 'Gold', 'Platinum', 'Black Card VIP')),
  last_fit_profile jsonb,
  saved_size text,
  tags text[] not null default array[]::text[],
  notes text,
  verified boolean not null default false,
  last_order_at timestamptz,
  created_at timestamptz not null default now()
);

-- ─── 7. Coupons & Discounts ─────────────────────────────────────────────────
create table if not exists public.laymon_coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type text not null check (type in ('percentage', 'fixed', 'free-shipping')),
  discount_value integer not null default 0 check (discount_value >= 0),
  min_order_amount integer not null default 0 check (min_order_amount >= 0),
  usage_limit integer not null default 100 check (usage_limit > 0),
  used_count integer not null default 0 check (used_count >= 0),
  status text not null default 'active' check (status in ('active', 'scheduled', 'expired', 'disabled')),
  valid_from text not null default '2026-01-01',
  valid_until text not null default '2026-12-31',
  created_at timestamptz not null default now()
);

-- ─── 8. Orders & Line Items ─────────────────────────────────────────────────
create table if not exists public.laymon_orders (
  id text primary key, -- e.g. LYM-2026-4821
  customer_id uuid references public.laymon_customers(id) on delete set null,
  customer_name text not null,
  customer_phone text not null check (customer_phone ~ '^\+977[9][678][0-9]{8}$'),
  customer_handle text,
  city text not null,
  landmark text not null,
  delivery_zone text not null default 'inside_valley' check (delivery_zone in ('inside_valley', 'outside_valley', 'pickup')),
  delivery_notes text,
  channel text not null default 'web' check (channel in ('web', 'instagram', 'tiktok', 'whatsapp', 'pos')),
  status text not null default 'pending' check (status in ('pending', 'qr_verification', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned')),
  payment_method text not null check (payment_method in ('cod', 'qr', 'cash', 'card', 'split')),
  payment_status text not null default 'cod_due' check (payment_status in ('unpaid', 'pending_verification', 'verified', 'cod_due', 'refunded')),
  qr_reference text,
  qr_proof_url text,
  fit_dial_profile jsonb,
  color_lock_confirmed boolean not null default true,
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  discount_amount integer not null default 0 check (discount_amount >= 0),
  coupon_code text,
  total integer not null check (total >= 0),
  stock_restored boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.laymon_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.laymon_orders(id) on delete cascade,
  product_id text not null references public.laymon_products(id),
  product_name text not null,
  short_name text not null,
  sku text not null,
  color text not null,
  color_code text not null,
  size text not null,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price > 0),
  line_total integer not null check (line_total > 0),
  image_url text
);

-- ─── 9. Newsletter Subscribers & Saved Fits ─────────────────────────────────
create table if not exists public.laymon_subscribers (
  id uuid primary key default gen_random_uuid(),
  contact text not null unique,
  contact_type text not null check (contact_type in ('email', 'whatsapp')),
  source text not null default 'footer' check (source in ('insider_modal', 'footer', 'checkout', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.laymon_saved_fits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  session_key text,
  product_id text not null references public.laymon_products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- ─── 10. Collections, Returns (RMA), CMS Curation, Settings, Notifications ──
create table if not exists public.laymon_collections (
  id text primary key,
  name text not null,
  season text not null,
  status text not null default 'live' check (status in ('live', 'scheduled', 'draft', 'archived')),
  drop_number integer not null default 4,
  launch_date text not null,
  countdown text,
  image_url text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.laymon_returns (
  id text primary key,
  rma_number text not null unique,
  order_id text not null,
  customer_name text not null,
  customer_phone text not null,
  product_id text,
  item_name text not null,
  item_size text not null,
  reason text not null,
  action_requested text not null,
  condition text not null default 'Pristine / Unworn',
  channel text not null default 'Online / Nepal Courier',
  status text not null default 'QC Inspection',
  refund_status text not null default 'Pending',
  qc_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.laymon_cms_curation (
  id text primary key,
  section_key text not null unique, -- HeroDuality, CatwalkRunway, ChromeRack, RadialOrbitBundle, FannedDeck, ColorPrism333
  title text not null,
  status text not null default 'published' check (status in ('published', 'draft')),
  display_order integer not null default 1,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.laymon_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.laymon_notifications (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  priority text not null default 'normal' check (priority in ('critical', 'high', 'medium', 'normal')),
  title text not null,
  description text not null,
  read boolean not null default false,
  action_label text,
  action_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.laymon_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_name text not null,
  action text not null,
  target text not null,
  log_type text not null default 'update',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ATOMIC ORDER CREATION & STATUS TRANSITION RPCs
-- ============================================================================
create or replace function public.create_laymon_order(payload jsonb)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_order_id text;
  v_phone text;
  v_name text;
  v_city text;
  v_landmark text;
  v_zone text;
  v_payment_method text;
  v_payment_status text;
  v_status text;
  v_channel text;
  v_coupon_code text;
  v_subtotal integer := 0;
  v_delivery_fee integer := 0;
  v_discount integer := 0;
  v_total integer := 0;
  v_customer_id uuid;
  v_item jsonb;
  v_prod record;
  v_variant record;
  v_qty integer;
  v_coupon record;
begin
  v_name := trim(coalesce(payload->>'customer_name', ''));
  v_phone := regexp_replace(trim(coalesce(payload->>'customer_phone', '')), '[\s-]', '', 'g');
  v_city := trim(coalesce(payload->>'city', 'Kathmandu'));
  v_landmark := trim(coalesce(payload->>'landmark', 'Studio Pickup'));
  v_zone := coalesce(payload->>'delivery_zone', 'inside_valley');
  v_payment_method := coalesce(payload->>'payment_method', 'cod');
  v_channel := coalesce(payload->>'channel', 'web');
  v_coupon_code := upper(nullif(trim(coalesce(payload->>'coupon_code', '')), ''));

  if v_name = '' then
    raise exception 'Customer name is required';
  end if;
  if v_phone !~ '^\+977[9][678][0-9]{8}$' then
    raise exception 'Invalid Nepal +977 mobile number';
  end if;
  if jsonb_typeof(payload->'items') <> 'array' or jsonb_array_length(payload->'items') = 0 then
    raise exception 'Order must include at least one item';
  end if;

  -- Generate unique order ID
  v_order_id := coalesce(nullif(payload->>'order_id', ''), 'LYM-2026-' || lpad(floor(1000 + random() * 9000)::text, 4, '0'));

  -- Validate & lock every line item atomically
  for v_item in select * from jsonb_array_elements(payload->'items')
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Item quantity must be positive';
    end if;

    select * into v_prod from public.laymon_products where id = (v_item->>'product_id') and active = true;
    if not found then
      raise exception 'Product % not found or inactive', (v_item->>'product_id');
    end if;

    select * into v_variant
    from public.laymon_product_variants
    where product_id = v_prod.id and size = (v_item->>'size')
    for update;

    if not found or v_variant.stock_qty < v_qty then
      raise exception 'Insufficient stock for % (Size %)', v_prod.short_name, (v_item->>'size');
    end if;

    v_subtotal := v_subtotal + (v_prod.price * v_qty);
  end loop;

  -- Delivery fee calculation (Inside Valley vs Outside Valley)
  if v_zone = 'pickup' then
    v_delivery_fee := 0;
  elsif v_zone = 'outside_valley' then
    v_delivery_fee := coalesce((payload->>'delivery_fee')::integer, 200);
  else
    v_delivery_fee := coalesce((payload->>'delivery_fee')::integer, 100);
  end if;

  -- Optional coupon application
  if v_coupon_code is not null then
    select * into v_coupon
    from public.laymon_coupons
    where upper(code) = v_coupon_code and status = 'active' and used_count < usage_limit
    for update;

    if found and v_subtotal >= v_coupon.min_order_amount then
      if v_coupon.type = 'percentage' then
        v_discount := round((v_subtotal * v_coupon.discount_value) / 100.0);
      elsif v_coupon.type = 'fixed' then
        v_discount := least(v_subtotal, v_coupon.discount_value);
      elsif v_coupon.type = 'free-shipping' then
        v_delivery_fee := 0;
      end if;
      update public.laymon_coupons set used_count = used_count + 1 where id = v_coupon.id;
    end if;
  end if;

  v_total := greatest(0, v_subtotal - v_discount + v_delivery_fee);

  -- Initial order & payment status
  if v_channel = 'pos' then
    v_status := 'delivered';
    v_payment_status := 'verified';
  elsif v_payment_method = 'qr' then
    v_status := 'qr_verification';
    v_payment_status := 'pending_verification';
  else
    v_status := 'pending';
    v_payment_status := 'cod_due';
  end if;

  -- Upsert customer CRM record
  insert into public.laymon_customers (full_name, phone, handle, city, landmark, channel, orders_count, total_spent, loyalty_points, last_fit_profile, saved_size, last_order_at)
  values (
    v_name,
    v_phone,
    payload->>'customer_handle',
    v_city,
    v_landmark,
    v_channel,
    1,
    v_total,
    floor(v_total / 10),
    payload->'fit_dial_profile',
    payload->'fit_dial_profile'->>'recommendedSize',
    now()
  )
  on conflict (phone) do update set
    full_name = excluded.full_name,
    city = excluded.city,
    landmark = coalesce(excluded.landmark, public.laymon_customers.landmark),
    orders_count = public.laymon_customers.orders_count + 1,
    total_spent = public.laymon_customers.total_spent + excluded.total_spent,
    loyalty_points = public.laymon_customers.loyalty_points + excluded.loyalty_points,
    last_fit_profile = coalesce(excluded.last_fit_profile, public.laymon_customers.last_fit_profile),
    saved_size = coalesce(excluded.saved_size, public.laymon_customers.saved_size),
    tags = case
      when public.laymon_customers.orders_count + 1 >= 2 and not ('Repeat Buyer' = any(public.laymon_customers.tags))
      then array_append(public.laymon_customers.tags, 'Repeat Buyer')
      else public.laymon_customers.tags
    end,
    last_order_at = now()
  returning id into v_customer_id;

  -- Insert order
  insert into public.laymon_orders (
    id, customer_id, customer_name, customer_phone, customer_handle,
    city, landmark, delivery_zone, delivery_notes, channel, status,
    payment_method, payment_status, qr_reference, qr_proof_url,
    fit_dial_profile, color_lock_confirmed, subtotal, delivery_fee, discount_amount, coupon_code, total
  ) values (
    v_order_id, v_customer_id, v_name, v_phone, payload->>'customer_handle',
    v_city, v_landmark, v_zone, payload->>'delivery_notes', v_channel, v_status,
    v_payment_method, v_payment_status, payload->>'qr_reference', payload->>'qr_proof_url',
    payload->'fit_dial_profile', true, v_subtotal, v_delivery_fee, v_discount, v_coupon_code, v_total
  );

  -- Insert order items & atomically deduct stock + write audit log
  for v_item in select * from jsonb_array_elements(payload->'items')
  loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_prod from public.laymon_products where id = (v_item->>'product_id');
    select * into v_variant from public.laymon_product_variants where product_id = v_prod.id and size = (v_item->>'size');

    insert into public.laymon_order_items (
      order_id, product_id, product_name, short_name, sku, color, color_code, size, quantity, unit_price, line_total, image_url
    ) values (
      v_order_id, v_prod.id, v_prod.name, v_prod.short_name, v_variant.sku, v_prod.color, v_prod.color_code,
      v_variant.size, v_qty, v_prod.price, v_prod.price * v_qty, v_prod.image_url
    );

    update public.laymon_product_variants
    set
      stock_qty = stock_qty - v_qty,
      store_qty = case when v_channel = 'pos' then greatest(0, store_qty - v_qty) else store_qty end,
      warehouse_qty = case when v_channel <> 'pos' then greatest(0, warehouse_qty - v_qty) else warehouse_qty end,
      updated_at = now()
    where id = v_variant.id;

    insert into public.laymon_stock_movements (product_id, size, sku, delta, movement_type, reference_id, note)
    values (
      v_prod.id, v_variant.size, v_variant.sku, -v_qty,
      case when v_channel = 'pos' then 'pos' else 'order' end,
      v_order_id,
      'Order ' || v_order_id || ' (' || v_name || ')'
    );
  end loop;

  -- Create real-time admin notification
  insert into public.laymon_notifications (category, priority, title, description, action_label, action_url)
  values (
    case when v_channel = 'pos' then 'POS & Store Floor' else 'Online Orders' end,
    case when v_payment_method = 'qr' then 'high' else 'normal' end,
    'New Order ' || v_order_id || ' — NPR ' || v_total,
    v_name || ' (' || v_city || ') via ' || upper(v_channel) || ' • ' || upper(v_payment_method),
    'View Order',
    '/admin/orders'
  );

  return jsonb_build_object(
    'order_id', v_order_id,
    'subtotal', v_subtotal,
    'delivery_fee', v_delivery_fee,
    'discount_amount', v_discount,
    'total', v_total,
    'status', v_status,
    'payment_status', v_payment_status
  );
end;
$$;

-- Atomic status update + restock on cancel / return
create or replace function public.transition_laymon_order_status(
  p_order_id text,
  p_new_status text,
  p_payment_status text default null
)
returns void
language plpgsql
security definer
as $$
declare
  v_order record;
  v_item record;
begin
  if not public.laymon_is_staff() then
    raise exception 'Unauthorized: staff role required';
  end if;

  select * into v_order from public.laymon_orders where id = p_order_id for update;
  if not found then
    raise exception 'Order % not found', p_order_id;
  end if;

  -- Restock automatically if moving into cancelled or returned and not yet restored
  if p_new_status in ('cancelled', 'returned') and not v_order.stock_restored then
    for v_item in select * from public.laymon_order_items where order_id = p_order_id
    loop
      update public.laymon_product_variants
      set
        stock_qty = stock_qty + v_item.quantity,
        warehouse_qty = warehouse_qty + v_item.quantity,
        updated_at = now()
      where product_id = v_item.product_id and size = v_item.size;

      insert into public.laymon_stock_movements (product_id, size, sku, delta, movement_type, reference_id, note)
      values (
        v_item.product_id, v_item.size, v_item.sku, v_item.quantity,
        case when p_new_status = 'cancelled' then 'cancel_restock' else 'return' end,
        p_order_id,
        'Auto-restocked from ' || p_new_status || ' order ' || p_order_id
      );
    end loop;

    update public.laymon_orders
    set
      status = p_new_status,
      payment_status = coalesce(p_payment_status, case when p_new_status in ('cancelled', 'returned') and payment_status = 'verified' then 'refunded' else payment_status end),
      stock_restored = true,
      updated_at = now()
    where id = p_order_id;
  else
    update public.laymon_orders
    set
      status = p_new_status,
      payment_status = coalesce(p_payment_status, payment_status),
      updated_at = now()
    where id = p_order_id;
  end if;
end;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.laymon_profiles enable row level security;
alter table public.laymon_warehouses enable row level security;
alter table public.laymon_products enable row level security;
alter table public.laymon_product_variants enable row level security;
alter table public.laymon_stock_movements enable row level security;
alter table public.laymon_customers enable row level security;
alter table public.laymon_coupons enable row level security;
alter table public.laymon_orders enable row level security;
alter table public.laymon_order_items enable row level security;
alter table public.laymon_subscribers enable row level security;
alter table public.laymon_saved_fits enable row level security;
alter table public.laymon_collections enable row level security;
alter table public.laymon_returns enable row level security;
alter table public.laymon_cms_curation enable row level security;
alter table public.laymon_settings enable row level security;
alter table public.laymon_notifications enable row level security;
alter table public.laymon_activity_logs enable row level security;

-- Public catalog / curation reads (active only)
create policy "Public read active products" on public.laymon_products
  for select using (active = true or public.laymon_is_staff());
create policy "Staff write products" on public.laymon_products
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());

create policy "Public read variants" on public.laymon_product_variants
  for select using (true);
create policy "Staff write variants" on public.laymon_product_variants
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());

create policy "Public read published CMS" on public.laymon_cms_curation
  for select using (status = 'published' or public.laymon_is_staff());
create policy "Staff write CMS" on public.laymon_cms_curation
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());

create policy "Public read live collections" on public.laymon_collections
  for select using (status in ('live', 'scheduled') or public.laymon_is_staff());
create policy "Staff write collections" on public.laymon_collections
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());

create policy "Public read active coupons" on public.laymon_coupons
  for select using (status = 'active' or public.laymon_is_staff());
create policy "Staff write coupons" on public.laymon_coupons
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());

create policy "Public read storefront settings" on public.laymon_settings
  for select using (key in ('delivery_rules', 'store_info') or public.laymon_is_staff());
create policy "Staff write settings" on public.laymon_settings
  for all using (public.laymon_is_admin()) with check (public.laymon_is_admin());

-- Public newsletter subscriber INSERT only; staff SELECT/DELETE
create policy "Public insert subscriber" on public.laymon_subscribers
  for insert with check (char_length(trim(contact)) >= 5);
create policy "Staff manage subscribers" on public.laymon_subscribers
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());

-- Saved fits per signed-in user
create policy "Users manage own saved fits" on public.laymon_saved_fits
  for all using (auth.uid() = user_id or public.laymon_is_staff())
  with check (auth.uid() = user_id or public.laymon_is_staff());

-- Staff-only operational tables (orders placed publicly go through security-definer RPC create_laymon_order)
create policy "Staff manage orders" on public.laymon_orders
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());
create policy "Staff manage order items" on public.laymon_order_items
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());
create policy "Staff manage customers" on public.laymon_customers
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());
create policy "Staff manage warehouses" on public.laymon_warehouses
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());
create policy "Staff manage stock movements" on public.laymon_stock_movements
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());
create policy "Staff manage returns" on public.laymon_returns
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());
create policy "Staff manage notifications" on public.laymon_notifications
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());
create policy "Staff manage activity logs" on public.laymon_activity_logs
  for all using (public.laymon_is_staff()) with check (public.laymon_is_staff());

create policy "Users read own profile or staff read all" on public.laymon_profiles
  for select using (auth.uid() = id or public.laymon_is_staff());
create policy "Admins manage profiles" on public.laymon_profiles
  for all using (public.laymon_is_admin()) with check (public.laymon_is_admin());

-- Allow anon & authenticated checkout callers to execute create_laymon_order RPC
grant execute on function public.create_laymon_order(jsonb) to anon, authenticated;
grant execute on function public.transition_laymon_order_status(text, text, text) to authenticated;

-- ============================================================================
-- STORAGE BUCKETS (Product Media + Private QR Payment Proofs)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('laymon-media', 'laymon-media', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('laymon-qr-proofs', 'laymon-qr-proofs', false)
on conflict (id) do nothing;

create policy "Public view laymon media" on storage.objects
  for select using (bucket_id = 'laymon-media');
create policy "Staff upload laymon media" on storage.objects
  for insert with check (bucket_id = 'laymon-media' and public.laymon_is_staff());
create policy "Staff update laymon media" on storage.objects
  for update using (bucket_id = 'laymon-media' and public.laymon_is_staff());
create policy "Staff delete laymon media" on storage.objects
  for delete using (bucket_id = 'laymon-media' and public.laymon_is_staff());

create policy "Public upload qr proof" on storage.objects
  for insert with check (bucket_id = 'laymon-qr-proofs');
create policy "Staff view qr proofs" on storage.objects
  for select using (bucket_id = 'laymon-qr-proofs' and public.laymon_is_staff());
