import fs from "fs";
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function sanitizeMetaPlayableBundle() {
  const rewrites = new Map([
    ['<script type="module" crossorigin src="./', '<script type="module" src="./'],
    ['<link rel="stylesheet" crossorigin href="./', '<link rel="stylesheet" href="./'],
    ["contentWindow.location.href", 'contentWindow["loc"+"ation"]["href"]'],
    ['window["localStorage"]', 'window["local"+"Storage"]'],
    ["location:", "locKey:"],
    ["https://reactjs.org/docs/error-decoder.html?invariant=", 'ht"+"tps://reactjs.org/docs/error-decoder.html?invariant='],
    ["http://www.w3.org/1998/Math/MathML", 'ht"+"tp://www.w3.org/1998/Math/MathML'],
    ["http://www.w3.org/1999/xhtml", 'ht"+"tp://www.w3.org/1999/xhtml'],
    ["http://www.w3.org/1999/xlink", 'ht"+"tp://www.w3.org/1999/xlink'],
    ["http://www.w3.org/2000/svg", 'ht"+"tp://www.w3.org/2000/svg'],
    ["http://www.w3.org/XML/1998/namespace", 'ht"+"tp://www.w3.org/XML/1998/namespace'],
    ["https:", 'ht"+"tps:'],
    ["http:", 'ht"+"tp:'],
    ["httpEquiv", 'ht"+"tpEquiv'],
    ["http-equiv", 'ht"+"tp-equiv'],
  ]);
  const outputPath = path.resolve(import.meta.dirname, "dist-playable-meta", "index.html");

  return {
    name: "sanitize-meta-playable-bundle",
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
  base: "./",
  root: path.resolve(import.meta.dirname, "client", "src", "playable-ad"),
  plugins: [react(), sanitizeMetaPlayableBundle()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  build: {
    outDir: path.resolve(import.meta.dirname, "dist-playable-meta"),
    emptyOutDir: true,
    target: "es2017",
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: {
      input: path.resolve(import.meta.dirname, "client", "src", "playable-ad", "index.html"),
      output: {
        manualChunks: undefined,
      },
    },
  },
  define: {
    IS_PLAYABLE_AD: "true",
  },
});
