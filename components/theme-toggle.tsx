"use client";

import { useEffect } from "react";

export function ThemeToggle() {
  useEffect(() => {
    const savedTheme = window.localStorage.getItem("krobo-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.dataset.theme = savedTheme;
    }
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const current =
      root.dataset.theme ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");
    const next = current === "dark" ? "light" : "dark";

    root.dataset.theme = next;
    window.localStorage.setItem("krobo-theme", next);
  }

  return (
    <button
      aria-label="Đổi giao diện sáng hoặc tối"
      className="theme-toggle"
      onClick={toggleTheme}
      title="Đổi giao diện sáng hoặc tối"
      type="button"
    >
      <svg
        aria-hidden="true"
        className="theme-icon"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          d="M20.2 15.1A8.3 8.3 0 0 1 8.9 3.8 8.3 8.3 0 1 0 20.2 15.1Z"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
      </svg>
    </button>
  );
}
