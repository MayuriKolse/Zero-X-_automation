import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./tests",
    testMatch: "**/*.spec.ts",
    reporter: [["html", { outputFolder: "playwright-report", open: "never" }]],
    use: {
        headless: false,
        launchOptions: {
            args: ["--start-maximized"],
        },
        viewport: null,
    },
});
