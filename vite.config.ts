import { existsSync } from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { portfolio } from "./server/vite-plugin";

export default defineConfig({
  plugins: [react(), tailwindcss(), portfolio()],
  define: { __HAS_RESUME__: JSON.stringify(existsSync(path.resolve(import.meta.dirname, "public/resume.pdf"))) },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  // 4783: a port nothing else on this machine uses.
  server: { port: 4783, strictPort: true },
  preview: { port: 4783, strictPort: true },
  build: { outDir: "dist", emptyOutDir: true },
});
