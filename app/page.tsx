import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatVnd } from "@/lib/format";

const purchaseSteps = [
  {
    title: "Chọn sản phẩm",
    description:
      "Xem ảnh, tính năng, phiên bản và thông tin tương thích trước khi quyết định.",
  },
  {
    title: "Thanh toán",
    description:
      "Thanh toán VietQR sẽ được bật sau khi tích hợp và kiểm thử webhook ở giai đoạn tiếp theo.",
  },
  {
    title: "Tải về",
    description:
      "Quyền tải sản phẩm sẽ có trong tài khoản sau khi thanh toán được tích hợp.",
  },
];

const questions = [
  {
    question: "Tôi có thể xem sản phẩm trước khi mua không?",
    answer:
      "Trang chi tiết sẽ có ảnh xem trước, mô tả, công nghệ và yêu cầu cài đặt. Nội dung từng sản phẩm sẽ được bổ sung khi có thông tin chính thức.",
  },
  {
    question: "Làm sao để nhận sản phẩm sau khi thanh toán?",
    answer:
      "Sau khi tích hợp thanh toán, quyền tải chỉ xuất hiện khi máy chủ xác nhận giao dịch hợp lệ. Trang chuyển hướng không thay thế bước xác minh.",
  },
  {
    question: "Tôi cần hỗ trợ thì liên hệ ở đâu?",
    answer:
      "Bạn có thể gửi email hoặc nhắn qua Facebook. Thông tin Zalo sẽ được bổ sung khi có đường dẫn chính thức.",
  },
];

export default async function Home() {
  let featuredProducts: {
    id: string;
    slug: string;
    name: string;
    description: string;
    image_path: string | null;
    price_vnd: number;
  }[] = [];
  let projects: {
    id: string;
    slug: string;
    name: string;
    description: string;
    image_path: string | null;
    demo_url: string | null;
  }[] = [];
  let listingError = false;
  const supabase = isSupabaseConfigured() ? await createClient() : null;

  if (supabase) {
    const [productsResult, projectsResult] = await Promise.all([
      supabase
        .from("products")
        .select("id, slug, name, description, image_path, price_vnd")
        .eq("is_published", true)
        .eq("is_featured", true)
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("projects")
        .select("id, slug, name, description, image_path, demo_url")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .limit(3),
    ]);

    if (productsResult.error || projectsResult.error) {
      console.error(
        "Home page content query failed",
        productsResult.error?.code ?? projectsResult.error?.code,
      );
      listingError = true;
    } else {
      featuredProducts = productsResult.data;
      projects = projectsResult.data;
    }
  }

  return (
    <>
      <section className="site-shell hero" aria-labelledby="hero-title">
        <div>
          <p className="hero-kicker">
            <span aria-hidden="true" className="hero-kicker-dot" />
            Portfolio & cửa hàng sản phẩm số
          </p>
          <h1 id="hero-title">
            Những ý tưởng web, thành sản phẩm.
          </h1>
          <p className="hero-copy">
            Chào mừng đến xưởng sáng tạo của KRobo — nơi website mẫu và công cụ
            số được giới thiệu bằng những nét riêng.
          </p>
          <p className="hero-note">
            Khẩu hiệu: <strong>[CẦN BỔ SUNG]</strong>
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#san-pham">
              Xem sản phẩm
            </a>
            <Link className="button button-secondary" href="/contact">
              Liên hệ
            </Link>
          </div>
        </div>

        <div className="hero-world">
          <span aria-hidden="true" className="hero-world-orbit hero-world-orbit-one" />
          <span aria-hidden="true" className="hero-world-orbit hero-world-orbit-two" />
          <svg
            aria-hidden="true"
            className="hero-spark hero-spark-one"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 1.5l2.4 7.6 7.6 2.4-7.6 2.4L12 21.5l-2.4-7.6L2 11.5l7.6-2.4L12 1.5Z" />
          </svg>
          <svg
            aria-hidden="true"
            className="hero-spark hero-spark-two"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 2l2.2 7.3L21.5 11.5l-7.3 2.2L12 21l-2.2-7.3L2.5 11.5l7.3-2.2L12 2Z" />
          </svg>
          <div className="hero-greeting">Xin chào!</div>
          <div className="hero-portrait-stage">
            <Image
              alt="Chân dung KRobo theo phong cách anime"
              className="hero-portrait"
              height={768}
              preload
              sizes="(max-width: 760px) 90vw, 450px"
              src="/krobo-profile-cartoon.webp"
              width={1251}
            />
          </div>
          <div aria-hidden="true" className="hero-world-caption">
            <span className="caption-dot" />
            Góc nhỏ của KRobo
          </div>
        </div>
      </section>

      <section
        className="section section-bordered"
        id="san-pham"
        aria-labelledby="products-heading"
      >
        <div className="site-shell">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Cửa hàng</p>
              <h2 id="products-heading">Sản phẩm nổi bật</h2>
              <p>
                Website mẫu và công cụ của KRobo. Danh mục, giá và bản demo
                chính thức sẽ được cập nhật sau.
              </p>
            </div>
            <Link className="text-link" href="/shop">
              Mở cửa hàng
            </Link>
          </div>

          {listingError ? (
            <div className="status-panel status-error" role="alert">
              Không tải được nội dung nổi bật. Vui lòng thử lại sau.
            </div>
          ) : featuredProducts.length ? (
            <div className="product-grid">
              {featuredProducts.map((product) => {
                const imageUrl =
                  product.image_path && supabase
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
                        <span>Ảnh sản phẩm [CẦN BỔ SUNG]</span>
                      )}
                    </Link>
                    <div className="product-card-body">
                      <p className="product-category">Sản phẩm nổi bật</p>
                      <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
                      <p className="product-card-description">{product.description}</p>
                      <div className="product-card-meta">
                        <strong>{formatVnd(product.price_vnd)}</strong>
                        <Link className="text-link" href={`/products/${product.slug}`}>
                          Chi tiết
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="project-empty">
              <span aria-hidden="true" className="empty-icon">
                <svg fill="none" viewBox="0 0 24 24">
                  <path
                    d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M8.5 14.5l2.5-3 2.5 2.5 2-2 2.5 2.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
              </span>
              <strong>Sản phẩm nổi bật: [CẦN BỔ SUNG]</strong>
              <p>
                Chưa có sản phẩm thật được xuất bản. Sản phẩm do quản trị viên
                tạo sẽ xuất hiện tại đây sau khi được duyệt.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="section section-bordered" aria-labelledby="projects-heading">
        <div className="site-shell">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Portfolio</p>
              <h2 id="projects-heading">Dự án tiêu biểu</h2>
            </div>
            <Link className="text-link" href="/about">
              Về KRobo
            </Link>
          </div>
          {listingError ? (
            <div className="status-panel status-error" role="alert">
              Không tải được danh sách dự án. Vui lòng thử lại sau.
            </div>
          ) : projects.length ? (
            <div className="project-grid">
              {projects.map((project) => {
                const imageUrl =
                  project.image_path && supabase
                    ? supabase.storage
                        .from("product-images")
                        .getPublicUrl(project.image_path).data.publicUrl
                    : null;
                return (
                  <article className="project-card" key={project.id}>
                    {imageUrl ? (
                      <Image
                        alt={`Ảnh dự án ${project.name}`}
                        height={360}
                        sizes="(max-width: 760px) 100vw, 33vw"
                        src={imageUrl}
                        width={640}
                      />
                    ) : (
                      <div className="project-card-placeholder">
                        Ảnh dự án [CẦN BỔ SUNG]
                      </div>
                    )}
                    <div className="product-card-body">
                      <h3>{project.name}</h3>
                      <p className="product-card-description">{project.description}</p>
                      {project.demo_url ? (
                        <a className="text-link" href={project.demo_url} rel="noreferrer" target="_blank">
                          Xem dự án
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="project-empty">
              <span aria-hidden="true" className="empty-icon empty-icon-mint">
                <svg fill="none" viewBox="0 0 24 24">
                  <path
                    d="M3.5 7.5A2.5 2.5 0 0 1 6 5h4l2 2h6a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5v-9Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                </svg>
              </span>
              <strong>Danh sách dự án: [CẦN BỔ SUNG]</strong>
              <p>
                Chưa có dự án thật nào được xuất bản. Không có dự án hoặc thành
                tích nào được tự tạo.
              </p>
            </div>
          )}
        </div>
      </section>

      <section
        className="section section-bordered"
        aria-labelledby="steps-heading"
      >
        <div className="site-shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Quy trình</p>
              <h2 id="steps-heading">Từ lựa chọn đến tải sản phẩm</h2>
            </div>
          </div>
          <div className="steps">
            {purchaseSteps.map((step, index) => (
              <article className="step" key={step.title}>
                <span className="step-number">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-bordered" aria-labelledby="faq-heading">
        <div className="site-shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Thông tin</p>
              <h2 id="faq-heading">Câu hỏi thường gặp</h2>
            </div>
          </div>
          <div className="faq-list">
            {questions.map((item) => (
              <details key={item.question}>
                <summary>
                  <span>{item.question}</span>
                  <svg
                    aria-hidden="true"
                    className="faq-chevron"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M6 9l6 6 6-6"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-bordered">
        <div className="site-shell">
          <div className="contact-panel">
            <div>
              <h2>Có câu hỏi về một sản phẩm?</h2>
              <p>
                Gửi lời nhắn cho KRobo. Email và Facebook hiện đã có; Zalo sẽ
                được bổ sung khi có liên kết chính thức.
              </p>
            </div>
            <Link className="button button-primary" href="/contact">
              Liên hệ KRobo
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
