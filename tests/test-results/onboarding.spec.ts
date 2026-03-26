import { test, expect, chromium } from "@playwright/test";
import path from "path";
import fs from "fs";
import * as dotenv from "dotenv";
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

test.afterAll(async () => {
    // Wait for HTML report to be generated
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

    const reportPath = "file://" + reportHtmlPath;
    await page.goto(reportPath, { waitUntil: "networkidle" });

    // Wait for report content to load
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

test("Verify Signup Form", async ({ page }) => {
    test.setTimeout(300000);

    await test.step("Navigate to login page", async () => {
        await page.goto(process.env.LOGIN_URL!);
        await page.click("text=Create Account");
    });

    await test.step("Fill signup form", async () => {
        await page.fill('input[placeholder="Enter name"]', "Mayuri Kolse");
        await page.selectOption("select", "Software Engineer");
        await page.fill(
            'input[placeholder="Enter corporate email"]',
            process.env.USER_EMAIL!,
        );
        await page.fill(
            'input[placeholder="Enter password"]',
            process.env.USER_PASSWORD!,
        );
        await page.fill(
            'input[placeholder="Enter phone number"]',
            "9373353706",
        );
        await page.locator('button[role="checkbox"]').click({ force: true });
        await page.click('button:has-text("Create Account")');
    });

    await test.step("Verify OTP", async () => {
        await page.waitForURL(/.*verify-otp/, { timeout: 10000 });
        console.log("Please enter the OTP manually...");
        await page.waitForURL(/.*onboarding|dashboard/, { timeout: 60000 });
    });

    await test.step("Get Started with AWS", async () => {
        await page.click("text=Get Started");
        await page.click("text=AWS");
    });

    await test.step("Enter AWS credentials", async () => {
        await page.fill('input[placeholder="Enter data source name"]', "AWS");
        await page.fill(
            'input[placeholder="Enter access key id"]',
            process.env.AWS_ACCESS_KEY!,
        );
        await page.fill(
            'input[placeholder="Enter secret access key"]',
            process.env.AWS_SECRET_KEY!,
        );
        await page.click('button[role="combobox"]');
        await page.click("text=Mumbai");
    });

    await test.step("Establish connection and launch security scan", async () => {
        await page.click("text=Establish Secure Connection");
        await page.click("text=Launch Security Scan", { timeout: 40000 });
        await page.waitForURL(/.*dashboard/, { timeout: 180000 });
    });

    await test.step("Navigate to Integrations", async () => {
        await page.locator('a[href="/integrations"]').click();
        await page.waitForURL(/.*integrations/, { timeout: 10000 });
        await page.waitForTimeout(10000);
    });
});
