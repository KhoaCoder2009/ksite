import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Đăng nhập",
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const notice =
    params.error === "google"
      ? "Đăng nhập Google chưa được cấu hình hoặc không thành công."
      : params.error === "configuration"
        ? "Thiếu cấu hình Supabase. Kiểm tra .env.local rồi thử lại."
        : undefined;

  return (
    <div className="site-shell auth-page">
      <AuthForm mode="sign-in" next={params.next} notice={notice} />
    </div>
  );
}
