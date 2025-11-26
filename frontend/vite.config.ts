import { defineConfig } from "vite";
import angular from "@analogjs/vite-plugin-angular";
import path from "path";

export default defineConfig({
  plugins: [angular()],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@import "src/styles.scss";`
      }
    }
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 4200,
  }
});
