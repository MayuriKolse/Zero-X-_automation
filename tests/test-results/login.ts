import { Page } from "@playwright/test";

export async function login(page: Page, email: string, password: string) {
    await page.goto(process.env.LOGIN_URL!);
    await page.fill('input[placeholder="Enter corporate email"]', email);
    await page.fill('input[placeholder="Enter password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/.*dashboard/, { timeout: 10000 });
}
