"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  googleSignInAction,
  requestPasswordResetAction,
  signInAction,
  signUpAction,
  updatePasswordAction,
  type AuthActionState,
} from "@/lib/auth/actions";

type AuthMode = "sign-in" | "sign-up" | "forgot-password" | "reset-password";

const emptyState: AuthActionState = {};

const copy: Record<AuthMode, { title: string; submit: string }> = {
  "sign-in": { title: "Đăng nhập", submit: "Đăng nhập" },
  "sign-up": { title: "Tạo tài khoản", submit: "Đăng ký" },
  "forgot-password": {
    title: "Khôi phục mật khẩu",
    submit: "Gửi liên kết đặt lại",
  },
  "reset-password": { title: "Đặt mật khẩu mới", submit: "Lưu mật khẩu mới" },
};

export function AuthForm({
  mode,
  next = "/account",
  notice,
}: {
  mode: AuthMode;
  next?: string;
  notice?: string;
}) {
  const action =
    mode === "sign-in"
      ? signInAction
      : mode === "sign-up"
        ? signUpAction
        : mode === "forgot-password"
          ? requestPasswordResetAction
          : updatePasswordAction;
  const [state, formAction, isPending] = useActionState(action, emptyState);

  return (
    <section className="auth-card" aria-labelledby="auth-title">
      <p className="eyebrow">KRobo account</p>
      <h1 id="auth-title">{copy[mode].title}</h1>
      {notice ? <p className="form-status">{notice}</p> : null}
      <form action={formAction} className="contact-form">
        {mode === "sign-up" ? (
          <div className="form-field">
            <label htmlFor="full-name">Tên hiển thị</label>
            <input
              autoComplete="name"
              id="full-name"
              maxLength={100}
              name="full_name"
              required
            />
          </div>
        ) : null}

        {mode !== "reset-password" ? (
          <div className="form-field">
            <label htmlFor="auth-email">Email</label>
            <input
              autoComplete="email"
              id="auth-email"
              maxLength={254}
              name="email"
              required
              spellCheck={false}
              type="email"
            />
          </div>
        ) : null}

        {mode !== "forgot-password" ? (
          <div className="form-field">
            <label htmlFor="auth-password">
              {mode === "reset-password" ? "Mật khẩu mới" : "Mật khẩu"}
            </label>
            <input
              autoComplete={
                mode === "sign-in" ? "current-password" : "new-password"
              }
              id="auth-password"
              maxLength={128}
              minLength={mode === "sign-in" ? 1 : 10}
              name="password"
              required
              type="password"
            />
            {mode !== "sign-in" ? (
              <span className="form-note">
                Ít nhất 10 ký tự, có chữ hoa, chữ thường và chữ số.
              </span>
            ) : null}
          </div>
        ) : null}

        {mode === "sign-in" ? (
          <input name="next" type="hidden" value={next} />
        ) : null}

        {state.error ? (
          <p className="form-feedback form-feedback-error" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.message ? (
          <p aria-live="polite" className="form-feedback" role="status">
            {state.message}
          </p>
        ) : null}

        <button
          className="button button-primary auth-submit"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Đang xử lý…" : copy[mode].submit}
        </button>
      </form>

      {mode === "sign-in" ? (
        <>
          <div className="auth-divider">
            <span>hoặc</span>
          </div>
          <form action={googleSignInAction}>
            <input name="next" type="hidden" value={next} />
            <button className="button button-secondary auth-submit" type="submit">
              Tiếp tục với Google
            </button>
          </form>
          <div className="auth-links">
            <Link href="/forgot-password">Quên mật khẩu?</Link>
            <Link href="/sign-up">Tạo tài khoản</Link>
          </div>
        </>
      ) : null}

      {mode === "sign-up" ? (
        <p className="auth-bottom-link">
          Đã có tài khoản? <Link href="/sign-in">Đăng nhập</Link>
        </p>
      ) : null}
      {mode === "forgot-password" ? (
        <p className="auth-bottom-link">
          <Link href="/sign-in">Quay lại đăng nhập</Link>
        </p>
      ) : null}
    </section>
  );
}
