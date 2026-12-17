import { expect, test } from "@playwright/test";

test("keeps the workspace navigable and the composer in view", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Reject optional" }).click();
  const field = page.getByRole("textbox", { name: "Message" });
  await expect(field).toBeVisible();
  await field.fill("/");
  await expect(page.getByRole("button", { name: /\/apps/ })).toBeVisible();
  await field.press("ArrowDown");
  await field.press("Enter");
  await expect(page.getByRole("main").getByText("/skills", { exact: true })).toBeVisible();
  await expect(field).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => innerWidth),
  );
});
