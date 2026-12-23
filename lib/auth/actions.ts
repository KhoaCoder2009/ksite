"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error?: string;
  message?: string;
};

const emailSchema = z.string().trim().email().max(254).transform((email) =>
  email.toLowerCase(),
);

const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
  next: z.string().optional(),
});

const signUpSchema = z.object({
  fullName: z.string().trim().min(1).max(100),
  email: emailSchema,
  password: z
    .string()
    .min(10)
    .max(128)
    .regex(/[a-z]/)
    .regex(/[A-Z]/)
    .regex(/[0-9]/),
});

const resetRequestSchema = z.object({ email: emailSchema });
const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(10)
    .max(128)
    .regex(/[a-z]/)
    .regex(/[A-Z]/)
    .regex(/[0-9]/),
});

function getSafeNextPath(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/account";
  }
  try {
    const url = new URL(value, "https://krobo.invalid");
    if (url.origin !== "https://krobo.invalid") {
      return "/account";
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/account";
  }
}

function getSiteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (!value) {
    throw new Error("NEXT_PUBLIC_SITE_URL is not configured.");
  }
  return new URL(value).origin;
}

function getFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function signInAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: getFormString(formData, "email"),
    password: getFormString(formData, "password"),
    next: getFormString(formData, "next"),
  });
  if (!parsed.success) {
    return { error: "Nhập email và mật khẩu hợp lệ." };
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch (error) {
    console.error("Supabase sign-in configuration error", error);
    return { error: "Chưa cấu hình kết nối Supabase cho ứng dụng." };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    console.error("Supabase sign-in failed", error.code);
    return { error: "Không đăng nhập được. Kiểm tra thông tin rồi thử lại." };
  }

  redirect(getSafeNextPath(parsed.data.next));
}

export async function signUpAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    fullName: getFormString(formData, "full_name"),
    email: getFormString(formData, "email"),
    password: getFormString(formData, "password"),
  });
  if (!parsed.success) {
    return {
      error:
        "Mật khẩu cần ít nhất 10 ký tự, có chữ thường, chữ hoa và chữ số.",
    };
  }

  let supabase;
  let siteUrl: string;
  try {
    supabase = await createClient();
    siteUrl = getSiteUrl();
  } catch (error) {
    console.error("Supabase sign-up configuration error", error);
    return { error: "Chưa cấu hình Supabase hoặc URL website." };
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${siteUrl}/auth/callback?next=%2Faccount`,
    },
  });
  if (error) {
    console.error("Supabase sign-up failed", error.code);
    return { error: "Không tạo được tài khoản. Hãy thử lại sau." };
  }

  if (data.session) {
    redirect("/account");
  }

  return {
    message: "Kiểm tra hộp thư để xác nhận địa chỉ email trước khi đăng nhập.",
  };
}

export async function googleSignInAction(formData: FormData): Promise<void> {
  const nextPath = getSafeNextPath(getFormString(formData, "next"));
  let supabase;
  let siteUrl: string;
  try {
    supabase = await createClient();
    siteUrl = getSiteUrl();
  } catch (error) {
    console.error("Google sign-in configuration error", error);
    redirect("/sign-in?error=configuration");
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(nextPath)}`,
    },
  });
  if (error || !data.url) {
    console.error("Google OAuth initialization failed", error?.code);
    redirect("/sign-in?error=google");
  }

  redirect(data.url);
}

export async function requestPasswordResetAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = resetRequestSchema.safeParse({
    email: getFormString(formData, "email"),
  });
  if (!parsed.success) {
    return { error: "Nhập địa chỉ email hợp lệ." };
  }

  let supabase;
  let siteUrl: string;
  try {
    supabase = await createClient();
    siteUrl = getSiteUrl();
  } catch (error) {
    console.error("Password reset configuration error", error);
    return { error: "Chưa cấu hình Supabase hoặc URL website." };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${siteUrl}/auth/callback?next=%2Freset-password`,
    },
  );
  if (error) {
    console.error("Password reset request failed", error.code);
  }

  return {
    message:
      "Nếu email có tài khoản, liên kết đặt lại mật khẩu sẽ được gửi đến hộp thư.",
  };
}

export async function updatePasswordAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = resetPasswordSchema.safeParse({
    password: getFormString(formData, "password"),
  });
  if (!parsed.success) {
    return {
      error:
        "Mật khẩu cần ít nhất 10 ký tự, có chữ thường, chữ hoa và chữ số.",
    };
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch (error) {
    console.error("Password update configuration error", error);
    return { error: "Chưa cấu hình kết nối Supabase." };
  }

  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claims?.claims?.sub) {
    return { error: "Liên kết đặt lại không hợp lệ hoặc đã hết hạn." };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    console.error("Password update failed", error.code);
    return { error: "Không cập nhật được mật khẩu. Hãy thử lại." };
  }

  redirect("/account");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Supabase sign-out failed", error.code);
    redirect("/account?error=sign-out");
  }
  redirect("/");
}
