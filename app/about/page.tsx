import type { Metadata } from "next";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Thông tin cá nhân, kỹ năng và dự án của KRobo.",
};

export default async function AboutPage() {
  let projects: {
    id: string;
    name: string;
    description: string;
    image_path: string | null;
    demo_url: string | null;
    source_url: string | null;
  }[] = [];
  let projectsError = false;
  const supabase = isSupabaseConfigured() ? await createClient() : null;

  if (supabase) {
    const { data, error } = await supabase
      .from("projects")
      .select("id, name, description, image_path, demo_url, source_url")
      .eq("is_published", true)
      .order("display_order", { ascending: true });
    if (error) {
      console.error("About page projects query failed", error.code);
      projectsError = true;
    } else {
      projects = data;
    }
  }

  return (
    <div className="site-shell">
      <header className="page-heading">
        <p className="eyebrow">Giới thiệu</p>
        <h1>Xin chào, tôi là KRobo.</h1>
        <p>
          Tôi xây dựng portfolio và cửa hàng sản phẩm số này để giới thiệu
          công việc của mình. Thông tin tiểu sử chi tiết: [CẦN BỔ SUNG]
        </p>
      </header>

      <div className="about-grid section">
        <aside className="about-aside" aria-label="Thông tin cần bổ sung">
          <div className="placeholder-panel">
            <strong>Kỹ năng: [CẦN BỔ SUNG]</strong>
            <p>Chưa có danh sách kỹ năng được cung cấp.</p>
          </div>
          <div className="placeholder-panel">
            <strong>Kinh nghiệm: [CẦN BỔ SUNG]</strong>
            <p>Chưa có thông tin kinh nghiệm được cung cấp.</p>
          </div>
        </aside>

        <div>
          <section className="content-block">
            <h2>Tiểu sử</h2>
            <p>[CẦN BỔ SUNG]</p>
          </section>
          <section className="content-block">
            <h2>Dự án</h2>
            {projectsError ? (
              <div className="status-panel status-error" role="alert">
                Không tải được danh sách dự án. Hãy thử lại sau.
              </div>
            ) : projects.length ? (
              <div className="about-project-list">
                {projects.map((project) => {
                  const imageUrl =
                    project.image_path && supabase
                      ? supabase.storage
                          .from("product-images")
                          .getPublicUrl(project.image_path).data.publicUrl
                      : null;
                  return (
                    <article className="about-project" key={project.id}>
                      {imageUrl ? (
                        <Image
                          alt={`Ảnh dự án ${project.name}`}
                          height={240}
                          sizes="(max-width: 760px) 100vw, 40vw"
                          src={imageUrl}
                          width={400}
                        />
                      ) : null}
                      <div>
                        <h3>{project.name}</h3>
                        <p>{project.description}</p>
                        <div className="about-project-links">
                          {project.demo_url ? (
                            <a href={project.demo_url} rel="noreferrer" target="_blank">
                              Bản demo
                            </a>
                          ) : null}
                          {project.source_url ? (
                            <a href={project.source_url} rel="noreferrer" target="_blank">
                              Mã nguồn
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p>
                Tên, mô tả, hình ảnh và liên kết dự án: [CẦN BỔ SUNG]. Không có
                dự án hoặc thành tích nào được tự tạo trong trang này.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
