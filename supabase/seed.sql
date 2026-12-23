-- SAMPLE DATA ONLY. These unpublished records are for local development.
-- They are not real KRobo products or projects.

insert into public.products (
  slug,
  name,
  category,
  description,
  long_description,
  features,
  technologies,
  installation_requirements,
  version,
  license,
  price_vnd,
  is_featured,
  is_published
)
values (
  'sample-only-website-template',
  'SAMPLE ONLY — website template',
  'website_template',
  'Dữ liệu minh họa cục bộ; không phải sản phẩm KRobo thật.',
  'Dữ liệu mẫu để kiểm tra cửa hàng khi phát triển trên máy cá nhân.',
  array['Nội dung mẫu'],
  array['Next.js', 'TypeScript'],
  'Chỉ dùng làm dữ liệu thử nghiệm.',
  '0.0.0-sample',
  'sample-only',
  0,
  false,
  false
)
on conflict (slug) do nothing;

insert into public.projects (
  slug,
  name,
  description,
  display_order,
  is_published
)
values (
  'sample-only-project',
  'SAMPLE ONLY — project test record',
  'Dữ liệu thử nghiệm cục bộ; không phải dự án hoặc thành tích của KRobo.',
  0,
  false
)
on conflict (slug) do nothing;
