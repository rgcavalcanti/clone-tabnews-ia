import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    setupFiles: ["./tests/env.js"],
    globalSetup: ["./tests/global-setup.js"],
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
