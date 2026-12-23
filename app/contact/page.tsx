import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Liên hệ",
  description: "Liên hệ với KRobo qua email, điện thoại hoặc Facebook.",
};

export default function ContactPage() {
  return (
    <div className="site-shell">
      <header className="page-heading">
        <p className="eyebrow">Liên hệ</p>
        <h1>Cùng bắt đầu một cuộc trò chuyện.</h1>
        <p>
          Có câu hỏi hoặc muốn trao đổi về sản phẩm? Chọn một kênh liên hệ bên
          dưới hoặc soạn lời nhắn qua biểu mẫu.
        </p>
      </header>

      <div className="contact-grid section">
        <section aria-labelledby="channels-heading">
          <h2 id="channels-heading">Kênh liên hệ</h2>
          <div className="contact-list">
            <a className="contact-link" href="mailto:trankhoa20709@gmail.com">
              <span>Email</span>
              <strong>trankhoa20709@gmail.com</strong>
            </a>
            <a className="contact-link" href="tel:+84933487119">
              <span>Điện thoại</span>
              <strong>0933 487 119</strong>
            </a>
            <a
              className="contact-link"
              href="https://www.facebook.com/DanzKhoaa/"
              target="_blank"
              rel="noreferrer"
            >
              <span>Facebook</span>
              <strong>DanzKhoaa</strong>
            </a>
            <div className="contact-link">
              <span>Zalo</span>
              <strong>[CẦN BỔ SUNG]</strong>
            </div>
            <div className="contact-link">
              <span>GitHub</span>
              <strong>[CẦN BỔ SUNG]</strong>
            </div>
          </div>
        </section>

        <section aria-labelledby="message-heading">
          <h2 id="message-heading">Gửi lời nhắn</h2>
          <ContactForm />
        </section>
      </div>
    </div>
  );
}
