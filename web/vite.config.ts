import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Для GitHub Pages нужно выставлять base = "/<repo>/"
// В GitHub Actions мы передадим BASE_PATH автоматически.
const base = process.env.BASE_PATH ?? "/";

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // чтобы в dev можно было ходить на /api/* без CORS
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});

