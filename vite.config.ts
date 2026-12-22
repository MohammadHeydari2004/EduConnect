import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const srcPath = fileURLToPath(new URL("./src", import.meta.url));

export default defineConfig({
  // Plugins
  plugins: [react(), tailwindcss()],

  // Path Aliases
  resolve: {
    alias: {
      "#": srcPath,
    },
  },

  // Development Server
  server: {
    host: "localhost",
    port: 4273,
    strictPort: true,
  },

  // Production Preview
  preview: {
    host: "localhost",
    port: 4173,
    strictPort: true,
  },

  // Build
  build: {
    sourcemap: false,
    emptyOutDir: true,
  },
});
