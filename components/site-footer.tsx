import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-shell footer-inner">
        <p className="footer-note">
          KRobo. Portfolio cá nhân.
        </p>
        <nav aria-label="Liên kết cuối trang" className="footer-links">
          <Link href="/about">Giới thiệu</Link>
          <Link href="/contact">Liên hệ</Link>
          <a href="mailto:trankhoa20709@gmail.com">Email</a>
        </nav>
      </div>
    </footer>
  );
}
