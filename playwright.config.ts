import { defineConfig } from "@playwright/test";
export default defineConfig({ testDir: "e2e", timeout: 60_000, workers: 2, fullyParallel: true, use: { actionTimeout: 10_000, baseURL: process.env.BASE_URL ?? "http://localhost:5178", channel: "chrome", viewport: { width: 1440, height: 810 }, reducedMotion: "reduce" } as never, reporter: "line" });
