import crypto from "crypto";
import fs from "fs";
import path from "path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

function walkFiles(baseDir: string, currentDir: string, ext: string, out: string[]): void {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(baseDir, fullPath, ext, out);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(ext)) {
      const rel = path.relative(baseDir, fullPath).split(path.sep).join("/");
      out.push(rel);
    }
  }
}

function getAvailableAssets(subdir: string, ext: string): string[] {
  const dir = path.resolve(__dirname, "public", subdir);
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  walkFiles(dir, dir, ext, results);
  return results.sort();
}

function swPrecachePlugin(): Plugin {
  return {
    name: "sw-precache-inject",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const swPath = path.join(distDir, "sw.js");
      if (!fs.existsSync(swPath)) return;

      const assetsDir = path.join(distDir, "assets");
      const assetUrls: string[] = [];
      if (fs.existsSync(assetsDir)) {
        const files = fs
          .readdirSync(assetsDir)
          .filter((name) => /\.(js|css|woff2?|svg|png|webp)$/i.test(name))
          .sort();
        for (const file of files) {
          assetUrls.push(`./assets/${file}`);
        }
      }

      const buildHash = crypto
        .createHash("sha256")
        .update(assetUrls.join("\n"))
        .digest("hex")
        .slice(0, 8);

      let swCode = fs.readFileSync(swPath, "utf-8");
      swCode = swCode.replace(
        '"v7-workshop-hub-shell-v5"',
        `"v7-workshop-hub-shell-v5-${buildHash}"`
      );
      swCode = swCode.replace(
        "const PRECACHE_ASSETS = []; // __VITE_PRECACHE_ASSETS__",
        `const PRECACHE_ASSETS = ${JSON.stringify(assetUrls)};`
      );
      fs.writeFileSync(swPath, swCode, "utf-8");
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), swPrecachePlugin()],
  define: {
    __GUIDE_WEBP_FILES__: JSON.stringify(getAvailableAssets("guides", ".webp")),
    __AUDIO_GUIDE_FILES__: JSON.stringify(getAvailableAssets("audio", ".mp3")),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@shared": path.resolve(__dirname, "../shared"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, "/");
          if (!norm.includes("node_modules")) return undefined;
          if (norm.includes("framer-motion")) return "vendor-motion";
          if (norm.includes("d3-")) return "vendor-d3";
          if (norm.includes("@radix-ui")) return "vendor-radix";
          if (norm.includes("react-dom") || norm.includes("/react/")) {
            return "vendor-react";
          }
          if (norm.includes("qrcode")) {
            return "vendor-beamer";
          }
          if (norm.includes("lucide-react") || norm.includes("sonner")) {
            return "vendor-icons";
          }
          return undefined;
        },
      },
    },
  },
});
