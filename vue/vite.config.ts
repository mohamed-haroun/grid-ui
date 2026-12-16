import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => ({
  plugins: [vue(), tailwindcss()],
  build:
    mode === "lib"
      ? {
          outDir: "dist-lib",
          lib: {
            entry: "src/index.ts",
            name: "GridUiVue",
            fileName: () => "gridui-vue.js",
            formats: ["es"],
          },
          rollupOptions: { external: ["vue", "lucide-vue-next"] },
        }
      : { outDir: "dist" },
}));
