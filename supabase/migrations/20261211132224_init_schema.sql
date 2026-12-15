create table public.stores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  marketplace text not null check (marketplace in ('trendyol')),
  seller_id text not null,
  display_name text,
  credentials_encrypted text,
  status text not null default 'disconnected',
  last_synced_at timestamptz,
  unique (user_id, marketplace, seller_id),
  unique (id, user_id)
);

-- Composite foreign keys enforce the owner and store on every relationship.
create table public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  store_id uuid not null,
  marketplace_product_id text,
  barcode text not null,
  title text,
  category_name text,
  cost_price numeric(12,2),
  vat_rate numeric(5,2),
  unique (store_id, barcode),
  unique (id, store_id, user_id),
  foreign key (store_id, user_id) references public.stores (id, user_id) on delete cascade
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  store_id uuid not null,
  marketplace_order_id text not null,
  order_number text,
  order_date timestamptz not null,
  status text,
  total_price numeric(12,2),
  shipping_cost numeric(12,2),
  unique (store_id, marketplace_order_id),
  unique (id, store_id, user_id),
  foreign key (store_id, user_id) references public.stores (id, user_id) on delete cascade
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  store_id uuid not null,
  order_id uuid not null,
  product_id uuid,
  marketplace_order_item_id text,
  barcode text,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2),
  discount numeric(12,2) default 0,
  commission_rate numeric(5,2),
  commission_amount numeric(12,2),
  unique (order_id, marketplace_order_item_id),
  unique (id, store_id, user_id),
  foreign key (order_id, store_id, user_id)
    references public.orders (id, store_id, user_id) on delete cascade,
  foreign key (product_id, store_id, user_id)
    references public.products (id, store_id, user_id) on delete set null (product_id)
);

create table public.returns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  store_id uuid not null,
  order_item_id uuid,
  marketplace_claim_id text,
  quantity integer check (quantity > 0),
  return_shipping_cost numeric(12,2),
  reason text,
  unique (store_id, marketplace_claim_id),
  foreign key (store_id, user_id) references public.stores (id, user_id) on delete cascade,
  foreign key (order_item_id, store_id, user_id)
    references public.order_items (id, store_id, user_id) on delete cascade
);

create table public.cost_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  store_id uuid unique not null,
  default_shipping_cost numeric(12,2),
  packaging_cost numeric(12,2) default 0,
  stopaj_rate numeric(5,2) default 0,
  prices_include_vat boolean default true,
  default_vat_rate numeric(5,2) default 20,
  foreign key (store_id, user_id) references public.stores (id, user_id) on delete cascade
);

create table public.sync_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  store_id uuid not null,
  started_at timestamptz default now(),
  finished_at timestamptz,
  status text check (status in ('running', 'success', 'error')),
  orders_imported integer default 0,
  error text,
  foreign key (store_id, user_id) references public.stores (id, user_id) on delete cascade
);

create index orders_store_date_idx on public.orders (store_id, order_date);
create index order_items_order_idx on public.order_items (order_id);
create index products_store_idx on public.products (store_id);
create index order_items_product_idx on public.order_items (product_id);
create index returns_order_item_idx on public.returns (order_item_id);
create index sync_runs_store_idx on public.sync_runs (store_id);

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'stores', 'products', 'orders', 'order_items', 'returns', 'cost_settings', 'sync_runs'
  ] loop
    execute format('create index on public.%I (user_id)', table_name);
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from public, anon, authenticated', table_name);
    execute format(
      'grant select, insert, update, delete on public.%I to authenticated, service_role',
      table_name
    );
    execute format(
      'create policy "Users manage their own rows" on public.%I for all to authenticated
       using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      table_name
    );
  end loop;
end
$$;
