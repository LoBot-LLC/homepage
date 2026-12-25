import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  // Vite/esbuild handles the TSX transform with the automatic React runtime.
  esbuild: {
    jsx: "automatic",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/**/*.test.tsx", "tests/**/*.test.ts"],
  },
});
