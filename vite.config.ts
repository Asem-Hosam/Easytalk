import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
export default defineConfig({
  optimizeDeps: { include: ["@huggingface/transformers"] },
  worker: { format: "es" },
  plugins: [react()],
  resolve: { alias: { "@": resolve(__dirname, "src") } },
});
