import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { formatVnd } from "@/lib/format";
import { RetryButton } from "@/components/retry-button";

export const metadata: Metadata = {
  title: "Cửa hàng",
  description: "Tìm và lọc website mẫu cùng công cụ số do KRobo phát triển.",
};

const optionalPriceFilter = z.preprocess(
  (value) => (value === "" || value === undefined ? undefined : value),
  z.coerce.number().int().min(0).optional(),
);

const filtersSchema = z
  .object({
    q: z.string().trim().max(80).optional(),
    category: z.enum(["website_template", "tool", "all"]).optional(),
    min: optionalPriceFilter,
    max: optionalPriceFilter,
    sort: z.enum(["newest", "price_asc", "price_desc"]).optional(),
    page: z.coerce.number().int().min(1).max(1000).optional(),
  })
  .refine(
    (filters) =>
      filters.min === undefined ||
      filters.max === undefined ||
      filters.min <= filters.max,
    { path: ["max"], message: "Giá tối đa phải lớn hơn giá tối thiểu." },
  );

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function paginationHref(
  filters: z.infer<typeof filtersSchema>,
  page: number,
) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.min !== undefined) params.set("min", String(filters.min));
  if (filters.max !== undefined) params.set("max", String(filters.max));
  if (filters.sort) params.set("sort", filters.sort);
  params.set("page", String(page));
  return `/shop?${params.toString()}`;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const parsed = filtersSchema.safeParse({
    q: firstValue(params.q),
    category: firstValue(params.category),
    min: firstValue(params.min),
    max: firstValue(params.max),
    sort: firstValue(params.sort),
    page: firstValue(params.page),
  });

  if (!parsed.success) {
    return (
      <div className="site-shell section">
        <div className="status-panel status-error" role="alert">
          Bộ lọc không hợp lệ. Hãy xóa bộ lọc và thử lại.
          <Link className="text-link" href="/shop">
            Xóa bộ lọc
          </Link>
        </div>
      </div>
    );
  }

  const filters = parsed.data;
  if (!isSupabaseConfigured()) {
    return (
      <div className="site-shell">
        <header className="page-heading">
          <p className="eyebrow">Cửa hàng</p>
          <h1>Website mẫu và công cụ.</h1>
          <p>Kết nối Supabase để tải danh sách sản phẩm.</p>
        </header>
        <div className="status-panel">
          Cấu hình <code>NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
          <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> trong{" "}
          <code>.env.local</code>, sau đó áp dụng migration.
        </div>
      </div>
    );
  }

  const pageSize = 12;
  const page = filters.page ?? 1;
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select(
      "id, slug, name, category, description, image_path, price_vnd, version, is_featured, created_at",
      { count: "exact" },
    )
    .eq("is_published", true);

  if (filters.q) {
    query = query.ilike("name", `%${filters.q}%`);
  }
  if (filters.category && filters.category !== "all") {
    query = query.eq("category", filters.category);
  }
  if (filters.min !== undefined) {
    query = query.gte("price_vnd", filters.min);
  }
  if (filters.max !== undefined) {
    query = query.lte("price_vnd", filters.max);
  }

  query =
    filters.sort === "price_asc"
      ? query.order("price_vnd", { ascending: true })
      : filters.sort === "price_desc"
        ? query.order("price_vnd", { ascending: false })
        : query.order("created_at", { ascending: false });

  const { data: products, error, count } = await query.range(
    (page - 1) * pageSize,
    page * pageSize - 1,
  );

  if (error) {
    console.error("Product listing query failed", error.code);
    return (
      <div className="site-shell section">
        <div className="status-panel status-error" role="alert">
          <p>
            Không tải được danh sách sản phẩm. Kiểm tra cấu hình Supabase và
            migration rồi tải lại trang. Mã lỗi: {error.code}.
          </p>
          <RetryButton />
        </div>
      </div>
    );
  }

  const pageCount = Math.max(1, Math.ceil((count ?? 0) / pageSize));

  return (
    <div className="site-shell">
      <header className="page-heading">
        <p className="eyebrow">Cửa hàng</p>
        <h1>Website mẫu và công cụ.</h1>
        <p>
          Tìm sản phẩm, so sánh giá và xem thông tin trước khi quyết định.
        </p>
      </header>

      <form className="shop-filters" action="/shop">
        <div className="form-field shop-search">
          <label htmlFor="shop-query">Tìm sản phẩm</label>
          <input
            autoComplete="off"
            id="shop-query"
            maxLength={80}
            name="q"
            placeholder="Nhập tên sản phẩm…"
            defaultValue={filters.q}
          />
        </div>
        <div className="form-field">
          <label htmlFor="shop-category">Loại sản phẩm</label>
          <select
            defaultValue={filters.category ?? "all"}
            id="shop-category"
            name="category"
          >
            <option value="all">Tất cả</option>
            <option value="website_template">Website mẫu</option>
            <option value="tool">Công cụ</option>
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="shop-min">Giá từ (VND)</label>
          <input
            id="shop-min"
            autoComplete="off"
            inputMode="numeric"
            min="0"
            name="min"
            type="number"
            defaultValue={filters.min}
          />
        </div>
        <div className="form-field">
          <label htmlFor="shop-max">Đến (VND)</label>
          <input
            id="shop-max"
            autoComplete="off"
            inputMode="numeric"
            min="0"
            name="max"
            type="number"
            defaultValue={filters.max}
          />
        </div>
        <div className="form-field">
          <label htmlFor="shop-sort">Sắp xếp</label>
          <select defaultValue={filters.sort ?? "newest"} id="shop-sort" name="sort">
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá thấp đến cao</option>
            <option value="price_desc">Giá cao đến thấp</option>
          </select>
        </div>
        <input name="page" type="hidden" value="1" />
        <div className="shop-filter-actions">
          <button className="button button-primary" type="submit">
            Lọc sản phẩm
          </button>
          <Link className="text-link" href="/shop">
            Xóa lọc
          </Link>
        </div>
      </form>

      <div aria-live="polite" className="shop-result-count">
        {count ?? 0} sản phẩm
      </div>

      {products.length === 0 ? (
        <div className="project-empty shop-empty">
          <strong>Chưa tìm thấy sản phẩm phù hợp.</strong>
          <p>Thử từ khóa khác hoặc xóa một vài bộ lọc.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => {
            const imageUrl = product.image_path
              ? supabase.storage
                  .from("product-images")
                  .getPublicUrl(product.image_path).data.publicUrl
              : null;

            return (
              <article className="product-card" key={product.id}>
                <Link
                  aria-label={`Xem ${product.name}`}
                  className="product-card-image"
                  href={`/products/${product.slug}`}
                >
                  {imageUrl ? (
                    <Image
                      alt=""
                      height={360}
                      sizes="(max-width: 760px) 100vw, 33vw"
                      src={imageUrl}
                      width={640}
                    />
                  ) : (
                    <span>Chưa có ảnh sản phẩm</span>
                  )}
                </Link>
                <div className="product-card-body">
                  <p className="product-category">
                    {product.category === "tool" ? "Công cụ" : "Website mẫu"}
                    {product.is_featured ? " · Nổi bật" : ""}
                  </p>
                  <h2>
                    <Link href={`/products/${product.slug}`}>{product.name}</Link>
                  </h2>
                  <p className="product-card-description">
                    {product.description}
                  </p>
                  <div className="product-card-meta">
                    <strong>{formatVnd(product.price_vnd)}</strong>
                    <span>v{product.version}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pageCount > 1 ? (
        <nav aria-label="Phân trang sản phẩm" className="pagination">
          {page > 1 ? (
            <Link href={paginationHref(filters, page - 1)}>Trang trước</Link>
          ) : (
            <span aria-disabled="true">Trang trước</span>
          )}
          <span>
            Trang {page} / {pageCount}
          </span>
          {page < pageCount ? (
            <Link href={paginationHref(filters, page + 1)}>Trang sau</Link>
          ) : (
            <span aria-disabled="true">Trang sau</span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
