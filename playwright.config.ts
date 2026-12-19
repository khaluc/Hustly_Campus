import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 95000,
  workers: 1,
  reporter: "list",
  use: {
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    baseURL: process.env.TEST_URL || "http://127.0.0.1:3177",
    permissions: ["clipboard-read", "clipboard-write"],
    trace: "retain-on-failure",
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "npm run start -- -p 3177",
        url: "http://127.0.0.1:3177",
        reuseExistingServer: false,
        env: { AI_API_KEY: "", AI_MODEL: "" },
      },
});
