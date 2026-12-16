import { defineConfig } from "vite";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import ejsPlugin from "./tools/vite-plugin-ejs.js";
import * as site from "./src/data/site.js";
import * as i18n from "./src/data/i18n.js";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: "./",
  plugins: [
    ejsPlugin({ ...site, ...i18n }),
    {
      name: "copy-db-json",
      generateBundle() {
        this.emitFile({ type: "asset", fileName: "db.json", source: readFileSync(resolve(root, "db.json"), "utf8") });
      }
    }
  ],
  css: { preprocessorOptions: { scss: { api: "modern-compiler" } } },
  server: { port: 5173, open: true },
  preview: { port: 4173 },
  root: ".",
  build: {
    outDir: "dist",
    sourcemap: true,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        index: resolve(root, "index.html"),
        courses: resolve(root, "courses.html"),
        "course-details": resolve(root, "course-details.html"),
        enrollment: resolve(root, "enrollment.html")
      }
    }
  }
});
