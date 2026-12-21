import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Vercel serves this app at the domain root. Keep the subdirectory base for
  // customdev/local hosts that publish under /hausofsauce/.
  base: process.env.VERCEL ? "/" : "/hausofsauce/",
  resolve: {
    extensions: [".mjs", ".mts", ".ts", ".tsx", ".jsx", ".js", ".json"],
  },
});
