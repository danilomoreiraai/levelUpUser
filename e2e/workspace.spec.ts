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
  const details = page.getByRole("combobox", { name: "Response length" });
  await details.focus();
  await expect(details).toHaveCSS("outline-style", "none");
  await expect(page.locator(".detail-select")).toHaveCSS("box-shadow", /inset/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => innerWidth),
  );
});

test("uses a bright orbit only during loading and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let releaseWorkspace = () => {};
  const waitForWorkspace = new Promise<void>((resolve) => {
    releaseWorkspace = resolve;
  });
  await page.route(/\/assets\/Workspace-[^/]+\.js$/, async (route) => {
    await waitForWorkspace;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  try {
    const loading = page.getByRole("status").filter({ hasText: "Getting your workspace ready" });
    await expect(loading).toBeVisible();
    await expect(loading.locator(".route-loading-ring")).toHaveCSS("animation-name", "none");
  } finally {
    releaseWorkspace();
  }
  await expect(page.getByRole("textbox", { name: "Message" })).toBeVisible();
  await expect(page.locator(".route-loading")).toHaveCount(0);
});

test("shows the local night sky and removes the square text focus ring", async ({ page }) => {
  const localNight = new Date();
  localNight.setHours(22, 30, 0, 0);
  await page.clock.setFixedTime(localNight);
  await page.goto("/");
  await page.getByRole("button", { name: "Reject optional" }).click();
  await expect(page.locator("[data-astro=moon]")).toBeVisible();
  const field = page.getByRole("textbox", { name: "Message" });
  await field.focus();
  await expect(field).toBeFocused();
  await expect(field).toHaveCSS("outline-style", "none");
  await expect(field).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator(".composer")).toHaveCSS("border-top-color", "rgba(182, 172, 202, 0.6)");

  localNight.setHours(10, 30, 0, 0);
  await page.clock.setFixedTime(localNight);
  await page.reload();
  await expect(page.locator("[data-astro=sun]")).toBeVisible();
});

test("uses a rounded outer focus indicator on every workspace search field", async ({ page }) => {
  await page.goto("/services");
  await page.getByRole("button", { name: "Reject optional" }).click();
  const search = page.getByRole("searchbox", { name: "Search", exact: true });
  await search.focus();
  await expect(search).toHaveCSS("outline-style", "none");
  await expect(search).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator(".top-search")).toHaveCSS(
    "border-top-color",
    "rgba(182, 172, 202, 0.6)",
  );
  await search.fill("QR Code");
  await expect(page.getByRole("link", { name: "QR Code Generator" })).toBeVisible();
  await expect(page.getByRole("link", { name: "URL Shortener" })).toHaveCount(0);

  const sidebar = page.getByRole("button", { name: "Open sidebar" });
  if (await sidebar.isVisible()) await sidebar.click();
  const conversations = page.getByRole("searchbox", { name: "Search conversations" });
  await conversations.focus();
  await expect(conversations).toHaveCSS("outline-style", "none");
  await expect(page.locator(".side-search")).toHaveCSS(
    "border-top-color",
    "rgba(182, 172, 202, 0.6)",
  );

  await page.getByRole("link", { name: "Explore & Learn" }).click();
  const guides = page.getByRole("searchbox", { name: "Search prompts" });
  await guides.focus();
  await expect(guides).toHaveCSS("outline-style", "none");
  await expect(page.locator(".guide-search label")).toHaveCSS(
    "border-top-color",
    "rgba(182, 172, 202, 0.6)",
  );
});
