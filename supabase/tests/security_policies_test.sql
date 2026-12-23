begin;
select plan(20);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data
)
values
  (
    '00000000-0000-4000-8000-000000000001',
    'authenticated',
    'authenticated',
    'rls-owner@example.test',
    'test-password',
    pg_catalog.now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"RLS owner"}'
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    'authenticated',
    'authenticated',
    'rls-customer@example.test',
    'test-password',
    pg_catalog.now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"RLS customer"}'
  );

insert into public.products (
  slug, name, category, price_vnd, is_published
)
values
  ('security-test-public', 'Security test public', 'tool', 1000, true),
  ('security-test-hidden', 'Security test hidden', 'tool', 1000, false);

insert into public.orders (id, user_id, total_vnd)
values
  (
    '00000000-0000-4000-8000-000000000101',
    '00000000-0000-4000-8000-000000000001',
    1000
  ),
  (
    '00000000-0000-4000-8000-000000000102',
    '00000000-0000-4000-8000-000000000002',
    1000
  );

insert into public.order_items (
  id, order_id, product_id, product_name_snapshot, version_snapshot,
  unit_price_vnd
)
select
  '00000000-0000-4000-8000-000000000201',
  '00000000-0000-4000-8000-000000000101',
  id,
  name,
  version,
  price_vnd
from public.products
where slug = 'security-test-public';

insert into public.product_versions (
  id, product_id, version, file_path
)
select
  '00000000-0000-4000-8000-000000000301',
  id,
  version,
  'products/private-test.zip'
from public.products
where slug = 'security-test-public';

insert into public.payments (
  order_id, provider_order_code, amount_vnd
)
values (
  '00000000-0000-4000-8000-000000000101',
  'security-test-payment-101',
  1000
);

insert into public.download_grants (
  id, user_id, order_item_id, product_version_id
)
values (
  '00000000-0000-4000-8000-000000000401',
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000201',
  '00000000-0000-4000-8000-000000000301'
);

select ok(
  (
    select count(*) = 9
    from pg_catalog.pg_class as relation
    join pg_catalog.pg_namespace as namespace
      on namespace.oid = relation.relnamespace
    where namespace.nspname = 'public'
      and relation.relname in (
        'profiles', 'products', 'product_versions', 'projects', 'orders',
        'order_items', 'payments', 'download_grants', 'messages'
      )
      and relation.relrowsecurity
  ),
  'RLS is enabled on every application table'
);

set local role anon;
select is(
  (select count(*)::integer from public.products where slug = 'security-test-public'),
  1,
  'anonymous visitors can see published products'
);
select is(
  (select count(*)::integer from public.products where slug = 'security-test-hidden'),
  0,
  'anonymous visitors cannot see unpublished products'
);
select ok(
  not has_table_privilege('anon', 'public.orders', 'select'),
  'anonymous visitors have no orders table grant'
);
select ok(
  not has_column_privilege(
    'anon',
    'public.product_versions',
    'file_path',
    'select'
  ),
  'anonymous visitors cannot read private product file paths'
);

set local role authenticated;
select pg_catalog.set_config(
  'request.jwt.claim.sub',
  '00000000-0000-4000-8000-000000000002',
  true
);
select pg_catalog.set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated"}',
  true
);

select is(
  (select count(*)::integer from public.profiles
   where id = '00000000-0000-4000-8000-000000000001'),
  0,
  'a customer cannot read another customer profile'
);
select is(
  (select count(*)::integer from public.profiles
   where id = '00000000-0000-4000-8000-000000000002'),
  1,
  'a customer can read their own profile'
);
select is(
  (select count(*)::integer from public.orders
   where id = '00000000-0000-4000-8000-000000000101'),
  0,
  'a customer cannot read another customer order'
);
select is(
  (select count(*)::integer from public.orders
   where id = '00000000-0000-4000-8000-000000000102'),
  1,
  'a customer can read their own order'
);
select is(
  (select count(*)::integer from public.order_items
   where order_id = '00000000-0000-4000-8000-000000000101'),
  0,
  'a customer cannot read another customer order items'
);
select is(
  (select count(*)::integer from public.payments
   where order_id = '00000000-0000-4000-8000-000000000101'),
  0,
  'a customer cannot read another customer payment'
);
select is(
  (select count(*)::integer from public.download_grants
   where id = '00000000-0000-4000-8000-000000000401'),
  0,
  'a customer cannot read another customer download grant'
);
select ok(
  not has_table_privilege('authenticated', 'public.orders', 'insert'),
  'customers have no direct order insert grant'
);
select ok(
  not has_column_privilege('authenticated', 'public.profiles', 'role', 'update'),
  'customers cannot update their profile role'
);
select ok(
  not has_column_privilege(
    'authenticated',
    'public.product_versions',
    'file_path',
    'select'
  ),
  'customers cannot read private product file paths'
);
select ok(
  not private.is_admin(),
  'a customer is not an administrator'
);
select ok(
  not has_function_privilege(
    'authenticated',
    'public.submit_contact_message(text,text,text,text)',
    'execute'
  ),
  'authenticated clients cannot bypass the contact server endpoint'
);
select ok(
  not has_function_privilege(
    'anon',
    'public.admin_revenue_vnd()',
    'execute'
  ),
  'anonymous visitors cannot call the admin revenue function'
);

set local role postgres;
update public.profiles
set role = 'admin'
where id = '00000000-0000-4000-8000-000000000001';

set local role authenticated;
select pg_catalog.set_config(
  'request.jwt.claim.sub',
  '00000000-0000-4000-8000-000000000001',
  true
);
select pg_catalog.set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
select ok(private.is_admin(), 'the database recognizes the admin profile');
select is(
  (select count(*)::integer from public.products where slug = 'security-test-hidden'),
  1,
  'an administrator can see unpublished products'
);

select * from finish();
rollback;
