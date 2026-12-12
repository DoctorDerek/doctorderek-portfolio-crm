import { defineConfig, devices } from "@playwright/test"

const LOCAL_PLAYWRIGHT_BASE_URL = "http://localhost:3100"
const isProtectedPreview = process.env.PLAYWRIGHT_VERCEL_TRUSTED_OIDC === "true"

const sharedPhaseSmokePattern =
  process.env.PLAYWRIGHT_PREVIEW_DEPLOYMENT_URL &&
  process.env.PLAYWRIGHT_DIRECT_SMOKE_GREP

export default defineConfig({
  testDir: "./e2e",
  grepInvert: sharedPhaseSmokePattern
    ? new RegExp(sharedPhaseSmokePattern)
    : undefined,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [["line"], ["html", { open: "never" }]] : "html",
  use: {
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || LOCAL_PLAYWRIGHT_BASE_URL,
    trace: isProtectedPreview ? "off" : "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
  ...(process.env.PLAYWRIGHT_TEST_BASE_URL
    ? {}
    : {
        webServer: {
          command: "pnpm dev --port 3100",
          url: LOCAL_PLAYWRIGHT_BASE_URL,
          reuseExistingServer: !process.env.CI,
        },
      }),
})
