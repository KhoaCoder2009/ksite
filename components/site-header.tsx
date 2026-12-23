import Link from "next/link";
import { HeaderNav } from "@/components/header-nav";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-shell header-inner">
        <Link aria-label="KRobo — về trang chủ" className="brand" href="/">
          <span aria-hidden="true" className="brand-mark">
            K
          </span>
          <span>KRobo</span>
        </Link>
        <HeaderNav />
        <div className="header-actions">
          <Link className="header-login" href="/sign-in">
            Đăng nhập
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
