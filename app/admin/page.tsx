import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatVnd } from "@/lib/format";
import {
  saveProductAction,
  saveProjectAction,
  deleteProductAction,
  deleteProjectAction,
  updateMessageStatusAction,
} from "@/lib/admin/actions";
import { AdminVersionUploadForm } from "@/components/admin-version-upload-form";
import { AdminImageUploadForm } from "@/components/admin-image-upload-form";
import { AdminDeleteForm } from "@/components/admin-delete-form";
import { RetryButton } from "@/components/retry-button";

export const metadata: Metadata = {
  title: "Quản trị",
  robots: { index: false, follow: false },
};

const notices: Record<string, string> = {
  "product-saved": "Đã lưu sản phẩm.",
  "project-saved": "Đã lưu dự án.",
  "product-deleted": "Đã xóa sản phẩm.",
  "project-deleted": "Đã xóa dự án.",
  "message-updated": "Đã cập nhật trạng thái lời nhắn.",
};

const errors: Record<string, string> = {
  "invalid-product": "Thông tin sản phẩm không hợp lệ.",
  "save-product": "Không lưu được sản phẩm. Kiểm tra slug có bị trùng không.",
  "delete-product": "Không xóa được sản phẩm. Sản phẩm đã có dữ liệu liên quan hoặc quyền truy cập bị từ chối.",
  "invalid-project": "Thông tin dự án không hợp lệ.",
  "save-project": "Không lưu được dự án. Kiểm tra slug có bị trùng không.",
  "delete-project": "Không xóa được dự án.",
  "invalid-message": "Trạng thái lời nhắn không hợp lệ.",
  "update-message": "Không cập nhật được lời nhắn.",
};

function ProductFields({
  product,
}: {
  product?: {
    id: string;
    slug: string;
    name: string;
    category: "website_template" | "tool";
    description: string;
    long_description: string;
    features: string[];
    technologies: string[];
    installation_requirements: string;
    image_path: string | null;
    demo_url: string | null;
    version: string;
    license: string;
    price_vnd: number;
    is_featured: boolean;
    is_published: boolean;
  };
}) {
  return (
    <>
      {product ? <input name="id" type="hidden" value={product.id} /> : null}
      <div className="admin-form-grid">
        <div className="form-field">
          <label htmlFor={`product-name-${product?.id ?? "new"}`}>Tên</label>
          <input
            autoComplete="off"
            defaultValue={product?.name}
            id={`product-name-${product?.id ?? "new"}`}
            maxLength={120}
            name="name"
            required
          />
        </div>
        <div className="form-field">
          <label htmlFor={`product-image-${product?.id ?? "new"}`}>
            Đường dẫn ảnh trong bucket
          </label>
          <input
            autoComplete="off"
            defaultValue={product?.image_path ?? ""}
            id={`product-image-${product?.id ?? "new"}`}
            maxLength={500}
            name="image_path"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`product-slug-${product?.id ?? "new"}`}>
            Slug (chữ thường, gạch nối)
          </label>
          <input
            autoComplete="off"
            defaultValue={product?.slug}
            id={`product-slug-${product?.id ?? "new"}`}
            maxLength={100}
            name="slug"
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            required
          />
        </div>
        <div className="form-field">
          <label htmlFor={`product-category-${product?.id ?? "new"}`}>Loại</label>
          <select
            defaultValue={product?.category ?? "website_template"}
            id={`product-category-${product?.id ?? "new"}`}
            name="category"
          >
            <option value="website_template">Website mẫu</option>
            <option value="tool">Công cụ</option>
          </select>
        </div>
        <div className="form-field">
          <label htmlFor={`product-price-${product?.id ?? "new"}`}>Giá (VND)</label>
          <input
            autoComplete="off"
            defaultValue={product?.price_vnd ?? 0}
            id={`product-price-${product?.id ?? "new"}`}
            min="0"
            name="price_vnd"
            required
            type="number"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`product-version-${product?.id ?? "new"}`}>Phiên bản</label>
          <input
            autoComplete="off"
            defaultValue={product?.version ?? "1.0.0"}
            id={`product-version-${product?.id ?? "new"}`}
            maxLength={40}
            name="version"
            required
          />
        </div>
        <div className="form-field">
          <label htmlFor={`product-license-${product?.id ?? "new"}`}>Giấy phép</label>
          <input
            autoComplete="off"
            defaultValue={product?.license ?? "personal"}
            id={`product-license-${product?.id ?? "new"}`}
            maxLength={80}
            name="license"
            required
          />
        </div>
        <div className="form-field admin-form-wide">
          <label htmlFor={`product-description-${product?.id ?? "new"}`}>
            Mô tả ngắn
          </label>
          <textarea
            defaultValue={product?.description}
            id={`product-description-${product?.id ?? "new"}`}
            maxLength={300}
            name="description"
            required
          />
        </div>
        <div className="form-field admin-form-wide">
          <label htmlFor={`product-long-description-${product?.id ?? "new"}`}>
            Mô tả chi tiết
          </label>
          <textarea
            defaultValue={product?.long_description}
            id={`product-long-description-${product?.id ?? "new"}`}
            maxLength={8000}
            name="long_description"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`product-features-${product?.id ?? "new"}`}>
            Tính năng (phân cách bằng dấu phẩy)
          </label>
          <textarea
            defaultValue={product?.features.join(", ")}
            id={`product-features-${product?.id ?? "new"}`}
            name="features"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`product-tech-${product?.id ?? "new"}`}>
            Công nghệ (phân cách bằng dấu phẩy)
          </label>
          <textarea
            defaultValue={product?.technologies.join(", ")}
            id={`product-tech-${product?.id ?? "new"}`}
            name="technologies"
          />
        </div>
        <div className="form-field admin-form-wide">
          <label htmlFor={`product-install-${product?.id ?? "new"}`}>
            Yêu cầu cài đặt
          </label>
          <textarea
            defaultValue={product?.installation_requirements}
            id={`product-install-${product?.id ?? "new"}`}
            name="installation_requirements"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`product-demo-${product?.id ?? "new"}`}>URL demo</label>
          <input
            autoComplete="off"
            defaultValue={product?.demo_url ?? ""}
            id={`product-demo-${product?.id ?? "new"}`}
            name="demo_url"
            type="url"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`product-published-${product?.id ?? "new"}`}>
            Hiển thị công khai
          </label>
          <select
            defaultValue={product?.is_published ? "true" : "false"}
            id={`product-published-${product?.id ?? "new"}`}
            name="is_published"
          >
            <option value="false">Bản nháp</option>
            <option value="true">Đã xuất bản</option>
          </select>
        </div>
        <div className="form-field">
          <label htmlFor={`product-featured-${product?.id ?? "new"}`}>
            Sản phẩm nổi bật
          </label>
          <select
            defaultValue={product?.is_featured ? "true" : "false"}
            id={`product-featured-${product?.id ?? "new"}`}
            name="is_featured"
          >
            <option value="false">Không</option>
            <option value="true">Có</option>
          </select>
        </div>
      </div>
      <button className="button button-primary" type="submit">
        {product ? "Lưu thay đổi" : "Tạo sản phẩm"}
      </button>
    </>
  );
}

function ProjectFields({
  project,
}: {
  project?: {
    id: string;
    slug: string;
    name: string;
    description: string;
    image_path: string | null;
    demo_url: string | null;
    source_url: string | null;
    display_order: number;
    is_published: boolean;
  };
}) {
  return (
    <>
      {project ? <input name="id" type="hidden" value={project.id} /> : null}
      <div className="admin-form-grid">
        <div className="form-field">
          <label htmlFor={`project-name-${project?.id ?? "new"}`}>Tên dự án</label>
          <input
            autoComplete="off"
            defaultValue={project?.name}
            id={`project-name-${project?.id ?? "new"}`}
            maxLength={120}
            name="name"
            required
          />
        </div>
        <div className="form-field">
          <label htmlFor={`project-slug-${project?.id ?? "new"}`}>Slug</label>
          <input
            autoComplete="off"
            defaultValue={project?.slug}
            id={`project-slug-${project?.id ?? "new"}`}
            maxLength={100}
            name="slug"
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            required
          />
        </div>
        <div className="form-field admin-form-wide">
          <label htmlFor={`project-description-${project?.id ?? "new"}`}>
            Mô tả
          </label>
          <textarea
            defaultValue={project?.description}
            id={`project-description-${project?.id ?? "new"}`}
            maxLength={1000}
            name="description"
            required
          />
        </div>
        <div className="form-field">
          <label htmlFor={`project-image-${project?.id ?? "new"}`}>
            Đường dẫn ảnh trong bucket
          </label>
          <input
            autoComplete="off"
            defaultValue={project?.image_path ?? ""}
            id={`project-image-${project?.id ?? "new"}`}
            name="image_path"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`project-order-${project?.id ?? "new"}`}>
            Thứ tự hiển thị
          </label>
          <input
            autoComplete="off"
            defaultValue={project?.display_order ?? 0}
            id={`project-order-${project?.id ?? "new"}`}
            min="0"
            name="display_order"
            type="number"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`project-demo-${project?.id ?? "new"}`}>URL demo</label>
          <input
            autoComplete="off"
            defaultValue={project?.demo_url ?? ""}
            id={`project-demo-${project?.id ?? "new"}`}
            name="demo_url"
            type="url"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`project-source-${project?.id ?? "new"}`}>
            URL mã nguồn
          </label>
          <input
            autoComplete="off"
            defaultValue={project?.source_url ?? ""}
            id={`project-source-${project?.id ?? "new"}`}
            name="source_url"
            type="url"
          />
        </div>
        <div className="form-field">
          <label htmlFor={`project-published-${project?.id ?? "new"}`}>
            Hiển thị công khai
          </label>
          <select
            defaultValue={project?.is_published ? "true" : "false"}
            id={`project-published-${project?.id ?? "new"}`}
            name="is_published"
          >
            <option value="false">Bản nháp</option>
            <option value="true">Đã xuất bản</option>
          </select>
        </div>
      </div>
      <button className="button button-primary" type="submit">
        {project ? "Lưu thay đổi" : "Tạo dự án"}
      </button>
    </>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="site-shell section">
        <div className="status-panel status-error" role="alert">
          Trang quản trị chưa được cấu hình. Hãy thiết lập các biến Supabase
          trong <code>.env.local</code>.
        </div>
      </div>
    );
  }

  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const [
    productsResult,
    projectsResult,
    ordersResult,
    profilesResult,
    messagesResult,
    versionsResult,
    revenueResult,
  ] = await Promise.all([
      supabase
        .from("products")
        .select(
          "id, slug, name, category, description, long_description, features, technologies, installation_requirements, demo_url, image_path, version, license, price_vnd, is_featured, is_published, created_at, updated_at",
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("projects")
        .select(
          "id, slug, name, description, image_path, demo_url, source_url, display_order, is_published, created_at, updated_at",
        )
        .order("display_order", { ascending: true }),
      supabase
        .from("orders")
        .select("id, user_id, status, total_vnd, created_at")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("profiles")
        .select("id, full_name, role, created_at")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("messages")
        .select("id, sender_name, sender_email, body, status, created_at")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("product_versions")
        .select("id, product_id, version, changelog, created_at")
        .order("created_at", { ascending: false }),
      supabase.rpc("admin_revenue_vnd"),
    ]);

  const failedQuery = [
    productsResult,
    projectsResult,
    ordersResult,
    profilesResult,
    messagesResult,
    versionsResult,
    revenueResult,
  ].find((result) => result.error);
  if (failedQuery?.error) {
    console.error("Admin dashboard query failed", failedQuery.error.code);
    return (
      <div className="site-shell section">
        <div className="status-panel status-error" role="alert">
          Không tải được dữ liệu quản trị. Hãy kiểm tra quyền quản trị và
          migration.
          <RetryButton />
        </div>
      </div>
    );
  }

  const products = productsResult.data ?? [];
  const projects = projectsResult.data ?? [];
  const orders = ordersResult.data ?? [];
  const profiles = profilesResult.data ?? [];
  const messages = messagesResult.data ?? [];
  const versions = versionsResult.data ?? [];
  const revenue = BigInt(revenueResult.data ?? "0");

  return (
    <div className="site-shell">
      <header className="page-heading">
        <p className="eyebrow">KRobo / Quản trị</p>
        <h1>Bảng điều khiển.</h1>
        <p>Chỉ tài khoản quản trị được xem dữ liệu và cập nhật nội dung.</p>
      </header>

      {params.notice && notices[params.notice] ? (
        <p className="status-banner" role="status">{notices[params.notice]}</p>
      ) : null}
      {params.error && errors[params.error] ? (
        <p className="status-banner status-error" role="alert">{errors[params.error]}</p>
      ) : null}

      <section aria-label="Tổng quan doanh thu" className="admin-metrics">
        <article className="admin-metric">
          <span>Tổng doanh thu từ đơn đã thanh toán</span>
          <strong>{formatVnd(revenue)}</strong>
        </article>
        <article className="admin-metric">
          <span>Sản phẩm</span>
          <strong>{products.length}</strong>
        </article>
        <article className="admin-metric">
          <span>Đơn hàng được tải</span>
          <strong>{orders.length}</strong>
        </article>
        <article className="admin-metric">
          <span>Khách hàng được tải</span>
          <strong>{profiles.filter((profile) => profile.role === "customer").length}</strong>
        </article>
      </section>

      <section aria-labelledby="admin-products" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Danh mục</p>
            <h2 id="admin-products">Sản phẩm</h2>
          </div>
        </div>
        <details className="admin-editor">
          <summary>Thêm sản phẩm</summary>
          <form action={saveProductAction} className="contact-form">
            <ProductFields />
          </form>
        </details>
        {products.length === 0 ? (
          <div className="project-empty">
            <strong>Chưa có sản phẩm.</strong>
            <p>Tạo sản phẩm thật trước khi xuất bản.</p>
          </div>
        ) : (
          <div className="admin-record-list">
            {products.map((product) => (
              <details className="admin-editor" key={product.id}>
                <summary>
                  <span>{product.name}</span>
                  <span className="admin-record-meta">
                    {product.is_published ? "Đã xuất bản" : "Bản nháp"} ·{" "}
                    {formatVnd(product.price_vnd)}
                  </span>
                </summary>
                <form action={saveProductAction} className="contact-form">
                  <ProductFields product={product} />
                </form>
                <AdminDeleteForm
                  action={deleteProductAction}
                  id={product.id}
                  label={product.name}
                  slug={product.slug}
                />
                <AdminImageUploadForm
                  label={`Tải ảnh cho ${product.name}`}
                  objectPath={`products/${product.id}`}
                />
                <div className="admin-version-block">
                  <h3>Các phiên bản</h3>
                  {versions.filter((version) => version.product_id === product.id).length > 0 ? (
                    <ul className="admin-version-list">
                      {versions
                        .filter((version) => version.product_id === product.id)
                        .map((version) => (
                          <li key={version.id}>
                            <strong>v{version.version}</strong>
                            {version.changelog ? ` — ${version.changelog}` : ""}
                          </li>
                        ))}
                    </ul>
                  ) : (
                    <p>Chưa có phiên bản tải xuống.</p>
                  )}
                </div>
                <div className="admin-version-block">
                  <h3>Phiên bản tải xuống</h3>
                  <p>
                    Tệp sẽ được giữ trong bucket riêng tư; quyền tải cho khách
                    được bật sau khi tích hợp thanh toán.
                  </p>
                  <AdminVersionUploadForm productId={product.id} />
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="admin-projects" className="section section-bordered">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Portfolio</p>
            <h2 id="admin-projects">Dự án</h2>
          </div>
        </div>
        <details className="admin-editor">
          <summary>Thêm dự án</summary>
          <form action={saveProjectAction} className="contact-form">
            <ProjectFields />
          </form>
        </details>
        {projects.length === 0 ? (
          <div className="project-empty">
            <strong>Chưa có dự án.</strong>
            <p>Tạo dự án thật trước khi xuất bản.</p>
          </div>
        ) : projects.map((project) => (
          <details className="admin-editor" key={project.id}>
            <summary>
              <span>{project.name}</span>
              <span className="admin-record-meta">
                {project.is_published ? "Đã xuất bản" : "Bản nháp"}
              </span>
            </summary>
            <form action={saveProjectAction} className="contact-form">
              <ProjectFields project={project} />
            </form>
            <AdminDeleteForm
              action={deleteProjectAction}
              id={project.id}
              label={project.name}
            />
            <AdminImageUploadForm
              label={`Tải ảnh cho ${project.name}`}
              objectPath={`projects/${project.id}`}
            />
          </details>
        ))}
      </section>

      <section aria-labelledby="admin-orders" className="section section-bordered">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Bán hàng</p>
            <h2 id="admin-orders">Đơn hàng</h2>
          </div>
        </div>
        {orders.length === 0 ? (
          <p>Chưa có đơn hàng.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th scope="col">Mã đơn</th><th scope="col">Khách hàng</th><th scope="col">Trạng thái</th><th scope="col">Tổng tiền</th></tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td><code>{order.id.slice(0, 8)}</code></td>
                    <td><code>{order.user_id.slice(0, 8)}</code></td>
                    <td>{order.status}</td>
                    <td>{formatVnd(order.total_vnd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="admin-customers" className="section section-bordered">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Tài khoản</p>
            <h2 id="admin-customers">Khách hàng</h2>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr><th scope="col">Tên hiển thị</th><th scope="col">Mã tài khoản</th><th scope="col">Vai trò</th></tr>
            </thead>
            <tbody>
              {profiles.length ? (
                profiles.map((profile) => (
                  <tr key={profile.id}>
                    <td>{profile.full_name || "Chưa có tên"}</td>
                    <td><code>{profile.id.slice(0, 8)}</code></td>
                    <td>{profile.role}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={3}>Chưa có tài khoản khách hàng.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="admin-messages" className="section section-bordered">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Hộp thư</p>
            <h2 id="admin-messages">Lời nhắn</h2>
          </div>
        </div>
        {messages.length === 0 ? (
          <p>Chưa có lời nhắn.</p>
        ) : (
          <div className="admin-record-list">
            {messages.map((message) => (
              <article className="admin-message" key={message.id}>
                <div>
                  <h3>{message.sender_name}</h3>
                  <a className="text-link" href={`mailto:${message.sender_email}`}>
                    {message.sender_email}
                  </a>
                  <p>{message.body}</p>
                </div>
                <form action={updateMessageStatusAction} className="admin-message-status">
                  <input name="id" type="hidden" value={message.id} />
                  <label htmlFor={`message-status-${message.id}`}>Trạng thái</label>
                  <select
                    defaultValue={message.status}
                    id={`message-status-${message.id}`}
                    name="status"
                  >
                    <option value="new">Mới</option>
                    <option value="read">Đã đọc</option>
                    <option value="replied">Đã phản hồi</option>
                    <option value="archived">Lưu trữ</option>
                  </select>
                  <button className="button button-secondary" type="submit">Cập nhật</button>
                </form>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="admin-account-link"><Link href="/account">Quay lại tài khoản</Link></p>
    </div>
  );
}
