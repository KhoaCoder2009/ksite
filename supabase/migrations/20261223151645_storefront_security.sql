create schema private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create type public.user_role as enum ('customer', 'admin');
create type public.product_category as enum ('website_template', 'tool');
create type public.order_status as enum ('pending', 'paid', 'cancelled', 'expired');
create type public.payment_status as enum ('pending', 'paid', 'failed', 'cancelled', 'refunded');
create type public.message_status as enum ('new', 'read', 'replied', 'archived');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null,
  category public.product_category not null,
  description text not null default '',
  long_description text not null default '',
  features text[] not null default '{}',
  technologies text[] not null default '{}',
  installation_requirements text not null default '',
  demo_url text,
  image_path text,
  version text not null default '1.0.0',
  license text not null default 'personal',
  price_vnd integer not null check (price_vnd >= 0),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.product_versions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  version text not null,
  changelog text not null default '',
  file_path text not null,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  unique (product_id, version)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  image_path text,
  demo_url text,
  source_url text,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  status public.order_status not null default 'pending',
  total_vnd integer not null check (total_vnd > 0),
  expires_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  product_id uuid not null references public.products (id) on delete restrict,
  product_version_id uuid references public.product_versions (id) on delete restrict,
  product_name_snapshot text not null,
  version_snapshot text not null,
  unit_price_vnd integer not null check (unit_price_vnd >= 0),
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete restrict,
  provider text not null default 'payos' check (provider = 'payos'),
  provider_order_code text not null unique,
  amount_vnd integer not null check (amount_vnd > 0),
  status public.payment_status not null default 'pending',
  reference text,
  checkout_url text,
  qr_code_data text,
  paid_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.download_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  order_item_id uuid not null references public.order_items (id) on delete restrict,
  product_version_id uuid not null references public.product_versions (id) on delete restrict,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  unique (order_item_id, product_version_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  body text not null,
  status public.message_status not null default 'new',
  ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create index products_published_category_price_idx
  on public.products (category, price_vnd)
  where is_published;
create index products_featured_published_idx
  on public.products (created_at desc)
  where is_published and is_featured;
create index product_versions_product_id_idx on public.product_versions (product_id);
create index projects_published_order_idx
  on public.projects (display_order, created_at desc)
  where is_published;
create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index orders_status_created_idx on public.orders (status, created_at desc);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);
create index order_items_product_version_id_idx on public.order_items (product_version_id);
create index payments_status_created_idx on public.payments (status, created_at desc);
create index download_grants_user_created_idx on public.download_grants (user_id, created_at desc);
create index download_grants_order_item_id_idx on public.download_grants (order_item_id);
create index download_grants_product_version_id_idx on public.download_grants (product_version_id);
create index messages_created_idx on public.messages (created_at desc);
create index messages_ip_hash_created_idx on public.messages (ip_hash, created_at desc);

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and exists (
      select 1
      from public.profiles as profile
      where profile.id = (select auth.uid())
        and profile.role = 'admin'::public.user_role
    );
$$;

revoke all on function private.is_admin() from public, anon, authenticated, service_role;
grant execute on function private.is_admin() to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(
      nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      pg_catalog.split_part(coalesce(new.email, ''), '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated, service_role;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function public.submit_contact_message(
  p_sender_name text,
  p_sender_email text,
  p_body text,
  p_ip_hash text
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  recent_message_count integer;
  created_message_id uuid;
begin
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_ip_hash, 0)
  );

  select count(*)::integer
    into recent_message_count
    from public.messages
    where ip_hash = p_ip_hash
      and created_at > pg_catalog.now() - interval '10 minutes';

  if recent_message_count >= 5 then
    raise exception using
      errcode = 'P0001',
      message = 'contact_rate_limit_exceeded';
  end if;

  insert into public.messages (sender_name, sender_email, body, ip_hash)
  values (p_sender_name, p_sender_email, p_body, p_ip_hash)
  returning id into created_message_id;

  return created_message_id;
end;
$$;

revoke all on function public.submit_contact_message(text, text, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.submit_contact_message(text, text, text, text)
  to service_role;

create or replace function public.admin_revenue_vnd()
returns numeric
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception using errcode = '42501', message = 'admin_required';
  end if;

  return (
    select coalesce(pg_catalog.sum(order_row.total_vnd), 0)::numeric
    from public.orders as order_row
    where order_row.status = 'paid'
  );
end;
$$;

revoke all on function public.admin_revenue_vnd()
  from public, anon, authenticated, service_role;
grant execute on function public.admin_revenue_vnd() to authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger products_set_updated_at before update on public.products
  for each row execute function private.set_updated_at();
create trigger product_versions_set_updated_at before update on public.product_versions
  for each row execute function private.set_updated_at();
create trigger projects_set_updated_at before update on public.projects
  for each row execute function private.set_updated_at();
create trigger orders_set_updated_at before update on public.orders
  for each row execute function private.set_updated_at();
create trigger order_items_set_updated_at before update on public.order_items
  for each row execute function private.set_updated_at();
create trigger payments_set_updated_at before update on public.payments
  for each row execute function private.set_updated_at();
create trigger download_grants_set_updated_at before update on public.download_grants
  for each row execute function private.set_updated_at();
create trigger messages_set_updated_at before update on public.messages
  for each row execute function private.set_updated_at();

grant usage on schema public to anon, authenticated, service_role;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_versions enable row level security;
alter table public.projects enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.download_grants enable row level security;
alter table public.messages enable row level security;

revoke all on table public.profiles, public.products, public.product_versions,
  public.projects, public.orders, public.order_items, public.payments,
  public.download_grants, public.messages
  from anon, authenticated, service_role;

grant select, update (full_name, avatar_url) on public.profiles to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select (id, product_id, version, changelog, created_at, updated_at)
  on public.product_versions to anon;
grant select (id, product_id, version, changelog, created_at, updated_at)
  on public.product_versions to authenticated;
grant insert, update, delete on public.product_versions to authenticated;
grant select on public.product_versions to service_role;
grant select, insert, update, delete on public.projects to authenticated;
grant select on public.orders, public.order_items, public.payments,
  public.download_grants, public.messages to authenticated;
grant update (status) on public.messages to authenticated;

grant select, update on public.profiles to service_role;
grant select, insert, update, delete on public.products, public.product_versions,
  public.projects to service_role;
grant select, insert, update on public.orders, public.payments to service_role;
grant select, insert on public.order_items, public.download_grants to service_role;
grant select, insert, update on public.messages to service_role;

grant select on public.products, public.projects to anon;
grant select on public.products, public.projects to authenticated;

create policy profiles_select_own
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_select_admin
  on public.profiles for select to authenticated
  using ((select private.is_admin()));
create policy profiles_update_own
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy products_select_published
  on public.products for select to anon, authenticated
  using (is_published);
create policy products_select_admin
  on public.products for select to authenticated
  using ((select private.is_admin()));
create policy products_insert_admin
  on public.products for insert to authenticated
  with check ((select private.is_admin()));
create policy products_update_admin
  on public.products for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy products_delete_admin
  on public.products for delete to authenticated
  using ((select private.is_admin()));

create policy product_versions_select_published
  on public.product_versions for select to anon, authenticated
  using (
    exists (
      select 1 from public.products as product
      where product.id = product_id and product.is_published
    )
  );
create policy product_versions_select_admin
  on public.product_versions for select to authenticated
  using ((select private.is_admin()));
create policy product_versions_insert_admin
  on public.product_versions for insert to authenticated
  with check ((select private.is_admin()));
create policy product_versions_update_admin
  on public.product_versions for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy product_versions_delete_admin
  on public.product_versions for delete to authenticated
  using ((select private.is_admin()));

create policy projects_select_published
  on public.projects for select to anon, authenticated
  using (is_published);
create policy projects_select_admin
  on public.projects for select to authenticated
  using ((select private.is_admin()));
create policy projects_insert_admin
  on public.projects for insert to authenticated
  with check ((select private.is_admin()));
create policy projects_update_admin
  on public.projects for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy projects_delete_admin
  on public.projects for delete to authenticated
  using ((select private.is_admin()));

create policy orders_select_owner
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()));
create policy orders_select_admin
  on public.orders for select to authenticated
  using ((select private.is_admin()));
create policy order_items_select_owner
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders as order_row
      where order_row.id = order_id
        and order_row.user_id = (select auth.uid())
    )
  );
create policy order_items_select_admin
  on public.order_items for select to authenticated
  using ((select private.is_admin()));
create policy payments_select_owner
  on public.payments for select to authenticated
  using (
    exists (
      select 1 from public.orders as order_row
      where order_row.id = order_id
        and order_row.user_id = (select auth.uid())
    )
  );
create policy payments_select_admin
  on public.payments for select to authenticated
  using ((select private.is_admin()));
create policy download_grants_select_owner
  on public.download_grants for select to authenticated
  using (user_id = (select auth.uid()));
create policy download_grants_select_admin
  on public.download_grants for select to authenticated
  using ((select private.is_admin()));

create policy messages_select_admin
  on public.messages for select to authenticated
  using ((select private.is_admin()));
create policy messages_update_admin
  on public.messages for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'product-files',
  'product-files',
  false,
  104857600,
  array['application/zip', 'application/x-zip-compressed', 'application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy product_images_admin_select
  on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));
create policy product_images_admin_insert
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select private.is_admin()));
create policy product_images_admin_update
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()))
  with check (bucket_id = 'product-images' and (select private.is_admin()));
create policy product_images_admin_delete
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));

create policy product_files_admin_select
  on storage.objects for select to authenticated
  using (bucket_id = 'product-files' and (select private.is_admin()));
create policy product_files_admin_insert
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-files' and (select private.is_admin()));
create policy product_files_admin_update
  on storage.objects for update to authenticated
  using (bucket_id = 'product-files' and (select private.is_admin()))
  with check (bucket_id = 'product-files' and (select private.is_admin()));
create policy product_files_admin_delete
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-files' and (select private.is_admin()));