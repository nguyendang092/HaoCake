import { defineConfig } from "vite";

// "vite build --mode app" ra thư mục dist-app cho Capacitor (Android/iOS), bản web vẫn ra dist
export default defineConfig(({ mode }) => ({
  base: mode === "app" ? "./" : "/",
  build: { outDir: mode === "app" ? "dist-app" : "dist" },
}));
