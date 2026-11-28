import fs from "fs";
import path from "path";
import { defineConfig } from "vite";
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

export default defineConfig({
  base: "./",
  plugins: [react()],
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
