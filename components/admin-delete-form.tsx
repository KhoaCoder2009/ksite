"use client";

import type { FormEvent } from "react";

export function AdminDeleteForm({
  action,
  id,
  slug,
  label,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  slug?: string;
  label: string;
}) {
  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(`Xóa "${label}"? Thao tác này không thể hoàn tác.`)) {
      event.preventDefault();
    }
  }

  return (
    <form action={action} className="admin-delete-form" onSubmit={confirmDelete}>
      <input name="id" type="hidden" value={id} />
      {slug ? <input name="slug" type="hidden" value={slug} /> : null}
      <button className="button button-danger" type="submit">
        Xóa
      </button>
    </form>
  );
}
