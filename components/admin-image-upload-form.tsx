"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AdminImageUploadForm({
  label,
  objectPath,
}: {
  label: string;
  objectPath: string;
}) {
  const [path, setPath] = useState("");
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    const file = formData.get("image");
    if (!(file instanceof File) || file.size === 0) {
      setStatus("Chọn ảnh trước khi tải lên.");
      return;
    }

    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
    if (!allowedTypes.has(file.type) || file.size > 5 * 1024 * 1024) {
      setStatus("Chỉ nhận ảnh JPG, PNG, WebP hoặc AVIF tối đa 5 MB.");
      return;
    }

    setPending(true);
    setStatus("");
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120);
      const uploadedPath = `${objectPath}/${crypto.randomUUID()}-${safeName}`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from("product-images")
        .upload(uploadedPath, file, { contentType: file.type, upsert: false });

      if (error) {
        console.error("Product image upload failed", error.message);
        setStatus("Không tải lên được ảnh. Hãy kiểm tra quyền quản trị.");
        return;
      }

      setPath(uploadedPath);
      setStatus("Đã tải ảnh lên. Sao chép đường dẫn vào trường ảnh rồi lưu bản ghi.");
    } catch (error) {
      console.error("Unexpected product image upload error", error);
      setStatus("Có lỗi khi tải ảnh lên. Hãy thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form action={handleSubmit} className="version-upload-form">
      <h3>{label}</h3>
      <div className="form-field">
        <label htmlFor={`image-upload-${objectPath}`}>Tệp ảnh (tối đa 5 MB)</label>
        <input
          accept="image/jpeg,image/png,image/webp,image/avif"
          id={`image-upload-${objectPath}`}
          name="image"
          required
          type="file"
        />
      </div>
      <button className="button button-secondary" disabled={pending} type="submit">
        {pending ? "Đang tải lên…" : "Tải ảnh"}
      </button>
      {path ? <p className="uploaded-path"><code>{path}</code></p> : null}
      <p aria-live="polite" className="form-status" role="status">{status}</p>
    </form>
  );
}
