"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

export function ContactForm() {
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionLock = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLock.current) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    submissionLock.current = true;
    setIsSubmitting(true);
    setStatus("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
          website: formData.get("website"),
        }),
      });
      const result = (await response.json()) as {
        error?: string;
        message?: string;
      };

      if (!response.ok || !result.message) {
        setStatus(result.error ?? "Không gửi được lời nhắn. Hãy thử lại.");
        return;
      }

      setStatus(result.message);
      form.reset();
    } catch (error) {
      console.error("Contact form request failed", error);
      setStatus("Không kết nối được. Hãy thử lại hoặc gửi email trực tiếp.");
    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="contact-name">Tên của bạn</label>
        <input
          autoComplete="name"
          id="contact-name"
          maxLength={100}
          name="name"
          placeholder="Ví dụ: Nguyễn An…"
          required
        />
      </div>
      <div className="form-field">
        <label htmlFor="contact-email">Email</label>
        <input
          autoComplete="email"
          id="contact-email"
          maxLength={254}
          name="email"
          placeholder="ban@example.com"
          required
          spellCheck={false}
          type="email"
        />
      </div>
      <div className="form-field">
        <label htmlFor="contact-message">Lời nhắn</label>
        <textarea
          id="contact-message"
          maxLength={4000}
          minLength={10}
          name="message"
          placeholder="Bạn muốn trao đổi điều gì?…"
          required
        />
      </div>
      <div aria-hidden="true" className="honeypot">
        <label htmlFor="contact-website">Website</label>
        <input
          autoComplete="off"
          id="contact-website"
          name="website"
          tabIndex={-1}
        />
      </div>
      <p className="form-note">
        Mỗi địa chỉ mạng có thể gửi tối đa 5 lời nhắn trong 10 phút. Nếu biểu
        mẫu chưa sẵn sàng, bạn vẫn có thể gửi email trực tiếp.
      </p>
      <button
        className="button button-primary"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Đang gửi…" : "Gửi lời nhắn"}
      </button>
      <p aria-live="polite" className="form-status" role="status">
        {status}
      </p>
    </form>
  );
}
