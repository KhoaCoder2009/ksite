import type { Metadata } from "next";
import { Fredoka, Nunito_Sans } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteOrigin } from "@/lib/site-url";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin", "latin-ext"],
});

const fredoka = Fredoka({
  variable: "--font-space-grotesk",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: {
    default: "KRobo — Portfolio và cửa hàng sản phẩm số",
    template: "%s | KRobo",
  },
  description:
    "Portfolio cá nhân và cửa hàng website mẫu, công cụ do KRobo phát triển.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "KRobo",
    url: getSiteOrigin(),
    title: "KRobo — Portfolio và cửa hàng sản phẩm số",
    description:
      "Portfolio cá nhân và cửa hàng website mẫu, công cụ do KRobo phát triển.",
  },
  twitter: {
    card: "summary_large_image",
    title: "KRobo — Portfolio và cửa hàng sản phẩm số",
    description:
      "Portfolio cá nhân và cửa hàng website mẫu, công cụ do KRobo phát triển.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${nunitoSans.variable} ${fredoka.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">
          Bỏ qua điều hướng
        </a>
        <SiteHeader />
        <main className="site-main" id="main-content">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
