import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-shell footer-inner">
        <div className="footer-brand">
          <Link aria-label="KRobo — về trang chủ" className="brand brand-small" href="/">
            <span aria-hidden="true" className="brand-mark">
              K
            </span>
            <span>KRobo</span>
          </Link>
          <p className="footer-note">Portfolio cá nhân &amp; cửa hàng sản phẩm số.</p>
        </div>
        <nav aria-label="Liên kết cuối trang" className="footer-links">
          <Link href="/">Trang chủ</Link>
          <Link href="/shop">Sản phẩm</Link>
          <Link href="/about">Giới thiệu</Link>
          <Link href="/contact">Liên hệ</Link>
          <a href="mailto:trankhoa20709@gmail.com">Email</a>
        </nav>
      </div>
    </footer>
  );
}
