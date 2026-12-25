"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { refreshPublicDataAction } from "@/lib/public-data-actions";

export function RetryButton({
  cacheTags,
}: {
  cacheTags?: ("products" | "projects")[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function retry() {
    startTransition(async () => {
      if (cacheTags?.length) {
        await refreshPublicDataAction(cacheTags);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <button
      className="button button-secondary"
      disabled={isPending}
      onClick={retry}
      type="button"
    >
      {isPending ? "Đang tải lại…" : "Thử tải lại"}
    </button>
  );
}
