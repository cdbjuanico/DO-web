import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    __ORDER_SUBMISSION_MODE__: JSON.stringify(mode === "vercel" ? "demo" : "api"),
  },
  server: {
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
}));
