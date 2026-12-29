import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    __ORDERING_ENABLED__: JSON.stringify(mode !== "vercel"),
  },
  server: {
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
}));
