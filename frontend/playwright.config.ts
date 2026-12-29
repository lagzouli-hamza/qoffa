import { defineConfig, devices } from "@playwright/test";

// L'application complète doit déjà tourner sur http://localhost:8080.
export default defineConfig({
  testDir: "e2e",
  use: {
    ...devices["Pixel 7"],
    baseURL: "http://localhost:8080",
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
});
