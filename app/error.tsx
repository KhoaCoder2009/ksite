"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application route error", error);
  }, [error]);

  return (
    <div className="site-shell section">
      <div className="status-panel status-error" role="alert">
        <h1>Trang này gặp sự cố.</h1>
        <p>Hãy thử tải lại. Nếu lỗi vẫn còn, vui lòng quay lại sau.</p>
        {error.digest ? <code>Mã lỗi: {error.digest}</code> : null}
        <button className="button button-primary" onClick={reset} type="button">
          Thử tải lại
        </button>
      </div>
    </div>
  );
}
