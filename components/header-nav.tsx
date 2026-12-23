"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Trang chủ" },
  { href: "/shop", label: "Sản phẩm" },
  { href: "/about", label: "Giới thiệu" },
  { href: "/contact", label: "Liên hệ" },
];

function HeaderNavFallback() {
  return (
    <nav aria-label="Điều hướng chính" className="main-nav">
      {navItems.map((item) => (
        <Link className="nav-link" href={item.href} key={item.href}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function HeaderNavActive() {
  const pathname = usePathname();

  return (
    <nav aria-label="Điều hướng chính" className="main-nav">
      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            aria-current={isActive ? "page" : undefined}
            className={isActive ? "nav-link is-active" : "nav-link"}
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function HeaderNav() {
  return (
    <Suspense fallback={<HeaderNavFallback />}>
      <HeaderNavActive />
    </Suspense>
  );
}
