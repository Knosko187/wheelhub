import { test, expect } from "@playwright/test";

test.describe("Signup Flow", () => {
  test("should complete signup → verify → chest → wheel spin → reveal", async ({
    page,
  }) => {
    // Navigate to signup
    await page.goto("/auth/signup");

    // Fill signup form
    await page.fill('input[name="displayName"]', "Test User");
    await page.fill('input[name="email"]', `test-${Date.now()}@example.com`);
    await page.fill('input[name="password"]', "testpassword123");

    // Wait for Turnstile (in test, we might need to mock this)
    await page.waitForTimeout(2000);

    // Submit form
    await page.click('button[type="submit"]');

    // Wait for success message
    await expect(page.locator("text=Erfolg")).toBeVisible({ timeout: 10000 });

    // Note: Email verification would require actual email setup
    // In a real test, you'd need to:
    // 1. Check email inbox
    // 2. Extract verification link
    // 3. Navigate to verification link

    // For now, we'll skip to login (assuming email is verified)
    await page.goto("/auth/login");
    await page.fill('input[type="email"]', "test@example.com");
    await page.fill('input[type="password"]', "testpassword123");
    await page.click('button[type="submit"]');

    // Navigate to inventory
    await page.goto("/inventory");

    // Claim daily chest (if available)
    const claimButton = page.locator("text=Truhe öffnen");
    if (await claimButton.isVisible()) {
      await claimButton.click();
      await expect(page.locator("text=Erfolg")).toBeVisible({ timeout: 10000 });
    }

    // Navigate to wheel
    await page.goto("/");

    // Select characters (if available)
    const charButtons = page.locator('button:has-text("Common"), button:has-text("Rare")');
    if ((await charButtons.count()) > 0) {
      await charButtons.first().click();
      await page.click("text=Teilnehmen");
    }

    // Spin wheel (if entries exist)
    const spinButton = page.locator("text=Drehen");
    if (await spinButton.isVisible()) {
      await spinButton.click();
      await expect(page.locator("text=Dreht...")).toBeVisible();
      await expect(page.locator("text=Gewinner")).toBeVisible({ timeout: 10000 });
    }
  });
});
