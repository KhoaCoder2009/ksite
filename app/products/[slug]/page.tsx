import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublicSupabaseEnv,
  isSupabaseConfigured,
} from "@/lib/supabase/env";
import { getProductBySlug } from "@/lib/products";
import { getPublicImageUrl } from "@/lib/public-data";
import { formatVnd } from "@/lib/format";
import { RetryButton } from "@/components/retry-button";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

function hasPublishedValue(value: string | null | undefined) {
  return Boolean(value?.trim() && value.trim() !== "[CẦN BỔ SUNG]");
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  if (!isSupabaseConfigured()) {
    return { title: "Chi tiết sản phẩm" };
  }

  const { slug } = await params;
  const { data: product, error } = await getProductBySlug(slug);
  if (error) {
    console.error("Product metadata query failed", error.code);
    return { title: "Chi tiết sản phẩm" };
  }
  if (!product) {
    return { title: "Không tìm thấy sản phẩm" };
  }
  const { NEXT_PUBLIC_SUPABASE_URL } = getPublicSupabaseEnv();

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.image_path
        ? [
            new URL(
              `/storage/v1/object/public/product-images/${product.image_path}`,
              NEXT_PUBLIC_SUPABASE_URL,
            ).toString(),
          ]
        : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  if (!isSupabaseConfigured()) {
    return (
      <div className="site-shell section">
        <div className="status-panel">
          Kết nối Supabase để xem thông tin sản phẩm.
        </div>
      </div>
    );
  }

  const { data: product, error } = await getProductBySlug(slug);
  if (error) {
    console.error("Product detail query failed", error.code);
    return (
      <div className="site-shell section">
        <div className="status-panel status-error" role="alert">
          <p>
            Không tải được chi tiết sản phẩm.
            {error.code ? ` Mã lỗi: ${error.code}.` : ""}
          </p>
          <RetryButton cacheTags={["products"]} />
        </div>
      </div>
    );
  }
  if (!product) {
    notFound();
  }

  const features = product.features.filter(hasPublishedValue);
  const technologies = product.technologies.filter(hasPublishedValue);
  const imageUrl = getPublicImageUrl(product.image_path);

  return (
    <div className="site-shell">
      <nav aria-label="Điều hướng đường dẫn" className="breadcrumbs">
        <Link href="/shop">Cửa hàng</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail">
        <div className="product-detail-visual">
          {imageUrl ? (
            <Image
              alt={`Ảnh sản phẩm ${product.name}`}
              height={720}
              priority
              sizes="(max-width: 760px) 100vw, 55vw"
              src={imageUrl}
              width={960}
            />
          ) : (
            <div className="product-detail-placeholder">
              Chưa có ảnh sản phẩm
            </div>
          )}
        </div>
        <article className="product-detail-copy">
          <p className="eyebrow">
            {product.category === "tool" ? "Công cụ" : "Website mẫu"}
          </p>
          <h1>{product.name}</h1>
          <p className="product-detail-description">{product.description}</p>
          <p className="product-detail-price">{formatVnd(product.price_vnd)}</p>
          <span
            aria-disabled="true"
            className="button button-primary button-disabled"
          >
            Thanh toán sẽ mở ở giai đoạn tiếp theo
          </span>
          <dl className="product-facts">
            <div>
              <dt>Phiên bản</dt>
              <dd>{product.version}</dd>
            </div>
            {hasPublishedValue(product.license) ? (
              <div>
                <dt>Giấy phép</dt>
                <dd>{product.license}</dd>
              </div>
            ) : null}
            {hasPublishedValue(product.installation_requirements) ? (
              <div>
                <dt>Yêu cầu cài đặt</dt>
                <dd>{product.installation_requirements}</dd>
              </div>
            ) : null}
          </dl>
          {product.demo_url ? (
            <a
              className="text-link"
              href={product.demo_url}
              rel="noreferrer"
              target="_blank"
            >
              Xem bản demo
            </a>
          ) : null}
        </article>
      </div>

      <section className="section section-bordered">
        <div
          className={
            features.length || technologies.length
              ? "product-description-grid"
              : "product-description-grid product-description-grid-single"
          }
        >
          <div className="content-block">
            <h2>Mô tả</h2>
            <p>{product.long_description || product.description}</p>
          </div>
          {features.length || technologies.length ? (
            <div className="content-block">
              {features.length > 0 ? (
                <>
                  <h2>Tính năng</h2>
                  <ul className="detail-list">
                    {features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </>
              ) : null}
              {technologies.length > 0 ? (
                <>
                  <h2>Công nghệ</h2>
                  <ul className="tag-list">
                    {technologies.map((technology) => (
                      <li key={technology}>{technology}</li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
