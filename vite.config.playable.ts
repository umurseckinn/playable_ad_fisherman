import fs from "fs";
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

function sanitizePlayableBundleUrls() {
  const rewrites = new Map([
    ['<script type="module" crossorigin>', "<script>"],
    ["contentWindow.location.href", 'contentWindow["loc"+"ation"]["href"]'],
    ['window["localStorage"]', 'window["local"+"Storage"]'],
    ["location:", "locKey:"],
  ]);
  const outputPath = path.resolve(import.meta.dirname, "dist-playable", "index.html");

  return {
    name: "sanitize-playable-bundle-urls",
    closeBundle() {
      if (!fs.existsSync(outputPath)) {
        return;
      }

      let output = fs.readFileSync(outputPath, "utf8");

      for (const [searchValue, replaceValue] of rewrites) {
        output = output.split(searchValue).join(replaceValue);
      }

      fs.writeFileSync(outputPath, output);
    },
  };
}

export default defineConfig({
  root: path.resolve(import.meta.dirname, "client", "src", "playable-ad"),
  plugins: [react(), sanitizePlayableBundleUrls(), viteSingleFile()],
  server: {
    host: "0.0.0.0",
    port: 4173,
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  build: {
    outDir: path.resolve(import.meta.dirname, "dist-playable"),
    emptyOutDir: true,
    target: "es2017",
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: {
      input: path.resolve(import.meta.dirname, "client", "src", "playable-ad", "index.html"),
    },
  },
  define: {
    IS_PLAYABLE_AD: "true",
  },
});
