/** Base URL for the backend API (set at build time via VITE_API_BASE). */
export const API_BASE =
  (import.meta.env?.VITE_API_BASE || "http://127.0.0.1:8000").replace(/\/+$/, "");
