import { test, expect, chromium } from "@playwright/test";
import path from "path";
import fs from "fs";
import { login } from "./login";

test.afterAll(async () => {
    const reportHtmlPath = path.resolve("playwright-report/index.html");
    let attempts = 0;
    while (!fs.existsSync(reportHtmlPath) && attempts < 10) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        attempts++;
    }

    if (!fs.existsSync(reportHtmlPath)) {
        console.log("HTML report not found, skipping PDF generation");
        return;
    }

    const browser = await chromium.launch();
    const page = await browser.newPage();

    await page.goto("file://" + reportHtmlPath, { waitUntil: "networkidle" });
    await page.waitForTimeout(3000);
    await page.waitForSelector("body", { timeout: 5000 });

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const pdfPath = path.resolve(`reports/TestReport_${timestamp}.pdf`);

    await page.pdf({
        path: pdfPath,
        format: "A4",
        printBackground: true,
        margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
    });

    await browser.close();
    console.log(`PDF report created: ${pdfPath}`);
});

test("Verify Login", async ({ page }) => {
    test.setTimeout(100000);

    await test.step("Verify Login URL launch successfully", async () => {
        await page.goto(process.env.LOGIN_URL!);
    });

    await test.step("Verify enter corporate email", async () => {
        await page.fill(
            'input[placeholder="Enter corporate email"]',
            process.env.USER_EMAIL!,
        );
    });

    await test.step("Verify enter password", async () => {
        await page.fill(
            'input[placeholder="Enter password"]',
            process.env.USER_PASSWORD!,
        );
    });

    await test.step("Verify click on LogIn button", async () => {
        await page.click('button[type="submit"]', { timeout: 10000 });
        await page.waitForURL(/.*dashboard/, { timeout: 10000 });
        console.log("Redirected to dashboard");
        await page.waitForTimeout(10000);
    });
});
