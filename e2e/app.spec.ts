import { expect, test } from "@playwright/test";

test("serves a lightweight portrait at the device density", async ({ page, request }, testInfo) => {
  await page.goto("/");
  const portrait = page.getByRole("img", { name: "Danilo Moreira", exact: true });
  await expect(portrait).toBeVisible();
  await expect(portrait).toHaveCSS("width", "144px");
  await expect(portrait).toHaveCSS("height", "144px");
  await expect(portrait).toHaveJSProperty("naturalWidth", 144);

  const density = Math.min(3, Math.ceil(testInfo.project.use.deviceScaleFactor ?? 1));
  const selectedImage = await portrait.evaluate((image: HTMLImageElement) => image.currentSrc);
  expect(selectedImage).toContain(`/assets/danilo-portrait-${144 * density}-`);

  const response = await request.get(selectedImage);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toBe("image/webp");
  expect((await response.body()).byteLength).toBeLessThanOrEqual(30 * 1024);
});

test("navigates between lazy-loaded routes", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /LevelUp User/ })).toBeVisible();

  await page.getByRole("button", { name: "Reject optional" }).click();
  await page.getByRole("link", { name: "Projects", exact: true }).click();

  await expect(page).toHaveURL(/\/projects$/);
  await expect(
    page.getByRole("heading", { name: "Ideas, products, and active builds." }),
  ).toBeVisible();
});

test("opens each service from its keyboard-focusable card", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Reject optional" }).click();
  await page.getByRole("link", { name: "Services", exact: true }).click();

  await expect(page).toHaveURL(/\/services$/);
  await expect(
    page.getByRole("heading", { name: "Simple tools for everyday tasks." }),
  ).toBeVisible();
  await expect(page.getByText("Coming soon", { exact: true })).toHaveCount(2);

  const destinations = [
    { name: "Personalized Link Page", path: "/services/link-page" },
    { name: "URL Shortener", path: "/services/url-shortener" },
    { name: "QR Code Generator", path: "/services/qr-code" },
  ];

  for (const { name, path } of destinations) {
    const card = page.getByRole("link", { name, exact: true });
    await card.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(card).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("heading", { name, exact: true, level: 1 })).toBeVisible();
    if (name !== "Personalized Link Page") {
      await expect(page.getByText("Coming soon", { exact: true })).toBeVisible();
    }
    await page.getByRole("link", { name: "Back to Services", exact: true }).click();
  }
});

test("keeps the link page in Services when viewing delivered projects", async ({ page }) => {
  await page.goto("/services");
  await page.getByRole("button", { name: "Reject optional" }).click();

  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Delivered", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Juliana Linktree", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "LevelUp User", exact: true })).toBeVisible();
});

test("persists granular privacy choices", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Manage" }).click();
  await page.getByRole("checkbox", { name: /Analytics/ }).check();
  await page.getByRole("button", { name: "Save choices" }).click();

  await page.reload();
  await expect(page.getByRole("button", { name: "Privacy choices" })).toBeVisible();
  await page.getByRole("button", { name: "Privacy choices" }).click();
  await expect(page.getByRole("checkbox", { name: /Analytics/ })).toBeChecked();
});

test("shows the not-found route", async ({ page }) => {
  await page.goto("/missing-page");
  await expect(page.getByRole("heading", { name: /Page not found/i })).toBeVisible();
});

test("serves HTML and hashed assets with safe cache policies", async ({ request }) => {
  const documentResponse = await request.get("/");
  const documentHtml = await documentResponse.text();
  const entryAsset = documentHtml.match(/src="\/(assets\/index-[^"]+\.js)"/)?.[1];

  expect(documentResponse.headers()["cache-control"]).toContain("max-age=0");
  expect(entryAsset).toBeTruthy();

  const assetResponse = await request.get(`/${entryAsset}`);
  expect(assetResponse.headers()["cache-control"]).toBe("public, max-age=31536000, immutable");

  const missingAssetResponse = await request.get("/assets/removed-release-chunk.js");
  expect(missingAssetResponse.status()).toBe(404);
  expect(missingAssetResponse.headers()["content-type"]).toBeUndefined();
});
