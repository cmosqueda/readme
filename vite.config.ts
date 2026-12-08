import path from "path";
import tailwindcss from "@tailwindcss/vite";

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { portfolioContent } from "./scripts/portfolio-content";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), portfolioContent()],
  base: "/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
