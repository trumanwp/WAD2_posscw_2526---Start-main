import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    globals: false,
    // NeDB file stores cannot be safely compacted from parallel workers
    fileParallelism: false,
    maxWorkers: 1,
  },
});
