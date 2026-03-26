import { test } from "@playwright/test";
import { login } from "./login";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const gcpJson = process.env.GCP_JSON!;
const gcpProjectId = process.env.GCP_PROJECT_ID!;

test("Verify GCP Integration", async ({ page }) => {
    test.setTimeout(120000);

    await test.step("Login", async () => {
        await login(page, process.env.USER_EMAIL!, process.env.USER_PASSWORD!);
        console.log("Logged in successfully");
    });
    await test.step("Navigate to Integrations", async () => {
        await page.locator('a[href="/integrations"]').click();
        await page.waitForURL(/.*integrations/, { timeout: 1000 });
        await page.waitForTimeout(1000);
        console.log("Navigated to Integrations page");
    });
    await test.step("Click on Add Integration button", async () => {
        await page.locator("text=Add Integration").click();
        await page.waitForTimeout(1000);
        console.log("Click on Add Integration button");
    });
    await test.step("Select GCP Project", async () => {
        await page.getByText("GCP Project").click();
        await page.waitForTimeout(1000);
        console.log("Selected GCP Project from dropdown");
    });
    await test.step("Verify Enter Data source name", async () => {
        await page.waitForSelector(
            'input[placeholder="Enter a name for this data source connection"]',
            { timeout: 15000 },
        );
        await page.fill(
            'input[placeholder="Enter a name for this data source connection"]',
            "GCP",
        );
        await page.waitForTimeout(2000);
        console.log("Entered data source name");
    });
    await test.step("Verify Enter the environment", async () => {
        await page.waitForSelector(
            'input[placeholder="Enter the environment"]',
            { timeout: 15000 },
        );
        await page.fill(
            'input[placeholder="Enter the environment"]',
            "Production GCP",
        );
        console.log("Entered environment name");
    });
    await test.step("Verify enter GCP project id", async () => {
        await page.waitForSelector(
            'input[placeholder="Enter GCP Project id"]',
            { timeout: 5000 },
        );
        await page.fill(
            'input[placeholder="Enter GCP Project id"]',
            gcpProjectId,
        );
        console.log("Entered GCP project id");
    });

    await test.step("Verify select GCP region", async () => {
        await page.locator('button[role="combobox"]').click();
        await page.waitForSelector("text=Mumbai", { timeout: 5000 });
        await page.click("text=Mumbai");
        console.log("Selected Mumbai region");
    });
    await test.step("Verify paste service account JSON", async () => {
        await page.waitForSelector('textarea[name="serviceAccountJson"]', {
            timeout: 5000,
        });
        await page.fill('textarea[name="serviceAccountJson"]', gcpJson);
        console.log("Pasted GCP service account JSON");
    });
    await test.step("Click on Verify Credential", async () => {
        await page.locator("text=Verify Credential").click();
        console.log("Clicked on Verify Credential button");
    });
    await test.step("Click on connect now button", async () => {
        await page.locator("text=Connect Now").click();
        console.log("Clicked on Connect Now button");
        await page.waitForTimeout(10000);
    });
});
// test
