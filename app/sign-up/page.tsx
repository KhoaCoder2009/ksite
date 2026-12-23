import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Tạo tài khoản",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <div className="site-shell auth-page">
      <AuthForm mode="sign-up" />
    </div>
  );
}
