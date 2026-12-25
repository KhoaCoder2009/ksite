import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="site-shell section">
      <div className="project-empty">
        <p className="eyebrow">404</p>
        <h1>Không tìm thấy trang này.</h1>
        <p>Địa chỉ có thể đã thay đổi hoặc nội dung không còn được công khai.</p>
        <Link className="button button-primary" href="/">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
