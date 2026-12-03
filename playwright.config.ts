import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./test",
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3200/",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "node -r esbuild-register ./test/serve.ts",
    url: "http://127.0.0.1:3200/",
    reuseExistingServer: !process.env.CI,
  },
});
