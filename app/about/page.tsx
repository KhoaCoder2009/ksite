import type { Metadata } from "next";
import Image from "next/image";
import { getPublicImageUrl, getPublishedProjects } from "@/lib/public-data";
import { RetryButton } from "@/components/retry-button";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Portfolio và các dự án đã công khai của KRobo.",
};

export default async function AboutPage() {
  const { data: projects, error } = await getPublishedProjects();
  if (error) {
    console.error("About page projects query failed", error.code);
  }
  return (
    <div className="site-shell">
      <header className="page-heading">
        <p className="eyebrow">Giới thiệu</p>
        <h1>Xin chào, tôi là KRobo.</h1>
        <p>Portfolio cá nhân và các dự án đã công khai.</p>
      </header>

      <section aria-labelledby="about-projects" className="section content-block">
        <h2 id="about-projects">Dự án</h2>
        {error ? (
          <div className="status-panel status-error" role="alert">
            <p>
              Không tải được danh sách dự án.
              {error.code ? ` Mã lỗi Supabase: ${error.code}.` : ""}
              {" "}Kiểm tra publishable key của môi trường đang chạy rồi thử lại.
            </p>
            <RetryButton cacheTags={["projects"]} />
          </div>
        ) : projects.length ? (
          <div className="about-project-list">
            {projects.map((project) => {
              const imageUrl = getPublicImageUrl(project.image_path);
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
                  ) : (
                    <div aria-hidden="true" className="project-card-placeholder" />
                  )}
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
          <div className="project-empty">
            <strong>Chưa có dự án công khai.</strong>
            <p>Dự án sẽ xuất hiện tại đây sau khi được xuất bản.</p>
          </div>
        )}
      </section>
    </div>
  );
}
