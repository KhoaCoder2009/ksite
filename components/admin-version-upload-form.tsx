"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AdminVersionUploadForm({ productId }: { productId: string }) {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    setPending(true);
    setStatus("");

    const version = String(formData.get("version") ?? "").trim();
    const changelog = String(formData.get("changelog") ?? "").trim();
    const file = formData.get("file");
    if (
      !version ||
      version.length > 40 ||
      changelog.length > 2000 ||
      !(file instanceof File) ||
      file.size === 0
    ) {
      setStatus("Nhập phiên bản hợp lệ và chọn tệp tải lên.");
      setPending(false);
      return;
    }

    const allowedTypes = new Set([
      "application/zip",
      "application/x-zip-compressed",
      "application/pdf",
    ]);
    if (!allowedTypes.has(file.type) || file.size > 100 * 1024 * 1024) {
      setStatus("Chỉ nhận ZIP hoặc PDF tối đa 100 MB.");
      setPending(false);
      return;
    }

    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120);
      const path = `products/${productId}/${crypto.randomUUID()}-${safeName}`;
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("product-files")
        .upload(path, file, { contentType: file.type, upsert: false });

      if (uploadError) {
        console.error("Product version upload failed", uploadError.message);
        setStatus("Không tải lên được tệp. Hãy kiểm tra quyền quản trị và thử lại.");
        return;
      }

      const { error: insertError } = await supabase
        .from("product_versions")
        .insert({ product_id: productId, version, changelog, file_path: path });

      if (insertError) {
        const { error: cleanupError } = await supabase.storage
          .from("product-files")
          .remove([path]);
        if (cleanupError) {
          console.error("Failed to clean up unregistered product file", cleanupError.message);
        }
        console.error("Product version record failed", insertError.code);
        setStatus(
          cleanupError
            ? "Tệp đã tải lên nhưng không tạo được phiên bản và chưa xóa được tệp. Cần kiểm tra bucket."
            : "Không lưu được thông tin phiên bản; tệp tạm đã được xóa.",
        );
        return;
      }

      formRef.current?.reset();
      setStatus("Đã tải lên tệp phiên bản.");
    } catch (error) {
      console.error("Unexpected product version upload error", error);
      setStatus("Có lỗi khi tải tệp lên. Hãy thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      action={handleSubmit}
      className="version-upload-form"
      encType="multipart/form-data"
      ref={formRef}
    >
      <div className="form-field">
        <label htmlFor={`version-${productId}`}>Phiên bản mới</label>
        <input
          autoComplete="off"
          id={`version-${productId}`}
          maxLength={40}
          name="version"
          required
        />
      </div>
      <div className="form-field">
        <label htmlFor={`changelog-${productId}`}>Ghi chú cập nhật</label>
        <textarea
          id={`changelog-${productId}`}
          maxLength={2000}
          name="changelog"
        />
      </div>
      <div className="form-field">
        <label htmlFor={`file-${productId}`}>Tệp ZIP hoặc PDF (tối đa 100 MB)</label>
        <input
          accept=".zip,.pdf,application/zip,application/pdf"
          id={`file-${productId}`}
          name="file"
          required
          type="file"
        />
      </div>
      <button className="button button-secondary" disabled={pending} type="submit">
        {pending ? "Đang tải lên…" : "Tải lên phiên bản"}
      </button>
      <p aria-live="polite" className="form-status" role="status">{status}</p>
    </form>
  );
}
