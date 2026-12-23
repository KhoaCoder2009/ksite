import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { requireUser } from "@/lib/auth/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Đặt mật khẩu mới",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="site-shell section">
        <div className="status-panel status-error" role="alert">
          Đặt lại mật khẩu chưa khả dụng vì Supabase chưa được cấu hình.
        </div>
      </div>
    );
  }

  await requireUser();
  return (
    <div className="site-shell auth-page">
      <AuthForm mode="reset-password" />
    </div>
  );
}
