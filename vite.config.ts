import path from "node:path";

import { reactRouter } from "@react-router/dev/vite";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import { defineConfig } from "vite";
import { watchAndRun } from "vite-plugin-watch-and-run";

export default defineConfig({
  plugins: [
    watchAndRun([
      {
        name: "content",
        watch: [
          path.resolve("content/blog/**/*"),
          path.resolve("static/**/*"),
          path.resolve("site.config.json"),
        ],
        run: "node ./scripts/generate-content.mjs",
        delay: 200,
      },
    ]),
    reactRouter(),
    vanillaExtractPlugin(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    // Vite 8 기본값은 Safari 16.4 이상이라, 화면 폭별 스타일이 그보다 옛 브라우저에서 무시된다
    target: ["es2020", "edge88", "firefox78", "chrome87", "safari14"],
    // Prevent route-level CSS chunking which can cause a flash of unstyled content
    // during client-side navigations on slow networks.
    cssCodeSplit: false,
  },
});
