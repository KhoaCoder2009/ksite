import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Khôi phục mật khẩu",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <div className="site-shell auth-page">
      <AuthForm mode="forgot-password" />
    </div>
  );
}
