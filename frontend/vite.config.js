import { fileURLToPath } from "node:url";
import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

function securityHeaders(apiOrigin, dev = false) {
  return {
    "Content-Security-Policy": [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "frame-src 'none'",
      dev ? "script-src 'self' 'unsafe-inline'" : "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob: ${apiOrigin}`,
      `connect-src 'self' ${apiOrigin}`,
      "font-src 'self' data:",
    ].join("; "),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  for (const key of Object.keys(env)) {
    if (key !== "VITE_API_BASE" && key !== "VITE_USER_NODE_ENV") {
      throw new Error(`Unexpected public variable: ${key}`);
    }
  }
  const api = new URL(env.VITE_API_BASE || "http://127.0.0.1:8000");
  if (!["http:", "https:"].includes(api.protocol) || api.username || api.password || api.search || api.hash) {
    throw new Error("Invalid VITE_API_BASE");
  }
  const apiOrigin = api.origin;

  return {
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    server: {
      headers: securityHeaders(apiOrigin, true),
    },
    preview: {
      headers: securityHeaders(apiOrigin),
    },
  };
});
