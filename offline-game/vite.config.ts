import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@tanstack/react-router": path("./src/shims/router.tsx"),
      "@": path("./src/site"),
    },
  },
  build: {
    // Çıktı depoya girer; uygulamayı derlemek için Node gerekmez.
    outDir: path("../app/src/main/assets/offline"),
    emptyOutDir: true,
    assetsInlineLimit: 0,
    modulePreload: { polyfill: false },
    rolldownOptions: {
      // Yalnızca düellonun kullandığı sözlükler; internetsiz modlarda çağrılmaz.
      external: [/\/tr-words$/, /\/tr-guesses$/],
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
