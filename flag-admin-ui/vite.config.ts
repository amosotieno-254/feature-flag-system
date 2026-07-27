import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/flags": "http://localhost:3000",
      "/evaluate": "http://localhost:3000",
    },
  },
});
