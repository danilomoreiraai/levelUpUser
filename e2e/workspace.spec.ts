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
  const localNight = new Date();
  localNight.setHours(22, 30, 0, 0);
  await page.clock.setFixedTime(localNight);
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

test("remembers the desktop sidebar choice and keeps the mobile drawer independent", async ({
  page,
}) => {
  await page.setViewportSize({ width: 896, height: 820 });
  await page.goto("/");
  const collapse = page.getByRole("button", { name: "Collapse sidebar" });
  const expand = page.getByRole("button", { name: "Open sidebar" });
  await expect(collapse).toBeVisible();
  await collapse.click();
  await expect(expand).toBeFocused();
  await page.reload();
  await expect(expand).toBeVisible();

  await page.setViewportSize({ width: 390, height: 820 });
  await expand.click();
  await expect(collapse).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(expand).toBeFocused();

  await page.setViewportSize({ width: 896, height: 820 });
  await expect(expand).toBeVisible();
  await expand.click();
  await expect(collapse).toBeFocused();
  await page.reload();
  await expect(collapse).toBeVisible();
});

test("shows separate capsule filters and highlights the selected one", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 820 });
  await page.goto("/");
  const all = page.getByRole("button", { name: "All", exact: true });
  const favorites = page.getByRole("button", { name: "Favorites", exact: true });
  const tags = page.getByRole("combobox", { name: "Tags" });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  for (const chip of [all, favorites, tags.locator("..")]) {
    await expect(chip).toHaveCSS("border-top-left-radius", "999px");
  }
  await expect(all).toHaveCSS("background-image", /218, 0, 69/);
  await favorites.click();
  await expect(favorites).toHaveAttribute("aria-pressed", "true");
  await expect(favorites).toHaveCSS("background-image", /218, 0, 69/);
  await expect(all).toHaveAttribute("aria-pressed", "false");
});

test("uses a restrained hover surface and a tinted halo for desktop shortcuts", async ({
  page,
}) => {
  const hasHover = await page.evaluate(() => matchMedia("(hover: hover)").matches);
  test.skip(!hasHover, "Hover appearance is limited to devices with a pointer.");
  const localNight = new Date();
  localNight.setHours(22, 30, 0, 0);
  await page.clock.setFixedTime(localNight);
  await page.goto("/");
  const shortcut = page.getByRole("button", { name: "Surprise me", exact: true });
  await expect(shortcut.locator(".shortcut-hint")).toHaveCSS("opacity", "0");
  await shortcut.hover();
  await expect(shortcut).toHaveCSS("background-image", /255, 174, 70/);
  await expect(shortcut.locator(".shortcut-hint")).toHaveCSS("opacity", "1");

  const status = page.locator(".ready");
  await status.hover();
  await expect(status).toHaveCSS("background-color", "rgba(255, 255, 255, 0.08)");
  const count = page.locator(".count");
  await count.hover();
  await expect(count).toHaveCSS("background-color", "rgba(255, 255, 255, 0.08)");
  await expect(shortcut.locator(".shortcut-hint")).toHaveCSS("opacity", "0");
});

test("browses suggestions on the home screen before opening a conversation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Reject optional" }).click();
  const projects = page.getByRole("button", { name: "Projects", exact: true });
  await projects.click();
  await expect(projects).toHaveAttribute("aria-pressed", "true");
  const suggestions = page.getByRole("region", { name: "Projects" });
  await expect(suggestions.getByRole("button", { name: /Explore shipped work/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Chat with LevelUp User" })).toHaveCount(0);

  const skills = page.getByRole("button", { name: "Skills", exact: true });
  await skills.click();
  await expect(projects).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("region", { name: "Skills" })).toBeVisible();
  await skills.click();
  await expect(page.getByRole("region", { name: "Skills" })).toHaveCount(0);

  await projects.click();
  await suggestions.getByRole("button", { name: /Explore shipped work/ }).click();
  await expect(page.getByRole("heading", { name: "Chat with LevelUp User" })).toBeVisible();
  await expect(page.locator(".question")).toHaveText("Which projects have already shipped?");
});

test("opens and closes a resource without losing the list or query", async ({ page }) => {
  await page.goto("/explore");
  await page.getByRole("button", { name: "Reject optional" }).click();
  await page.getByRole("button", { name: "Resources", exact: true }).click();
  const search = page.getByRole("searchbox", { name: "Search prompts" });
  await search.fill("projects");
  const project = page.getByRole("button", { name: /Projects What projects/ });
  await project.click();
  const reader = page.getByRole("region", { name: "Projects" });
  await expect(reader).toBeVisible();
  await expect(reader.getByRole("heading")).toBeFocused();
  await reader.getByRole("button", { name: "Close resource" }).click();
  await expect(reader).toHaveCount(0);
  await expect(project).toBeFocused();
  await expect(search).toHaveValue("projects");
  await project.click();
  await reader.getByRole("button", { name: "Open in chat" }).click();
  await expect(page.getByRole("heading", { name: "Chat with LevelUp User" })).toBeVisible();
});

test("uses the local clock for theme and keeps the astro in position through the eclipse", async ({
  page,
}) => {
  const localNoon = new Date();
  localNoon.setHours(12, 0, 0, 0);
  await page.clock.setFixedTime(localNoon);
  await page.goto("/");
  await page.getByRole("button", { name: "Reject optional" }).click();
  const theme = page.getByRole("button", { name: "Dark theme" });
  const workspace = page.locator(".workspace");
  const documentRoot = page.locator("html");
  await expect(workspace).toHaveAttribute("data-theme", "light");
  await expect(theme).toHaveAttribute("data-astro", "sun");
  await expect(theme).toHaveText("");
  await expect(theme).toHaveAttribute("style", /--astro-x: 50%; --astro-y: 18%/);
  const position = await theme.boundingBox();

  await theme.click();
  await expect(documentRoot).toHaveAttribute("data-eclipse", "dark");
  await expect(workspace).toHaveAttribute("data-theme", "dark");
  await expect(theme).toHaveAttribute("data-astro", "moon");
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await expect(documentRoot).not.toHaveAttribute("data-eclipse");
  expect(await theme.boundingBox()).toEqual(position);

  await theme.press("Enter");
  await expect(workspace).toHaveAttribute("data-theme", "light");
  await expect(theme).toHaveAttribute("aria-pressed", "false");
  await expect(documentRoot).not.toHaveAttribute("data-eclipse");

  await theme.click();
  await expect(documentRoot).not.toHaveAttribute("data-eclipse");
  const menu = page.getByRole("button", { name: "Open sidebar" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("link", { name: "Explore & Learn" }).click();
  await expect(workspace).toHaveAttribute("data-theme", "dark");
  await page.goBack();
  await expect(theme).toHaveAttribute("data-astro", "moon");
  await page.reload();
  await expect(theme).toHaveAttribute("data-astro", "sun");
  await expect(workspace).toHaveAttribute("data-theme", "light");
});

test("changes theme immediately when reduced motion is enabled", async ({ page }) => {
  const localNight = new Date();
  localNight.setHours(21, 0, 0, 0);
  await page.clock.setFixedTime(localNight);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const theme = page.getByRole("button", { name: "Dark theme", pressed: true });
  await expect(theme).toHaveAttribute("data-astro", "moon");
  await theme.click();
  await expect(page.locator("html")).not.toHaveAttribute("data-eclipse");
  await expect(page.getByRole("button", { name: "Dark theme", pressed: false })).toHaveAttribute(
    "data-astro",
    "sun",
  );
});

test("holds the eclipse layers at the original bounds throughout the slower reveal", async ({
  page,
}) => {
  const localMorning = new Date();
  localMorning.setHours(8, 30, 0, 0);
  await page.clock.setFixedTime(localMorning);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByRole("button", { name: "Reject optional" }).click();
  const theme = page.getByRole("button", { name: "Dark theme" });

  for (const astro of ["moon", "sun"]) {
    const bounds = await theme.boundingBox();
    if (!bounds) throw new Error("The horizon control is missing.");

    await theme.click();
    await expect(theme).toHaveAttribute("data-astro", astro);
    const frames = await page.evaluate(async () => {
      const root = document.documentElement;
      const samples = [];
      while (root.hasAttribute("data-eclipse")) {
        await new Promise(requestAnimationFrame);
        const group = getComputedStyle(root, "::view-transition-group(horizon-astro)");
        if (group.animationName !== "none" || !group.width.endsWith("px")) continue;
        const old = getComputedStyle(root, "::view-transition-old(horizon-astro)");
        const next = getComputedStyle(root, "::view-transition-new(horizon-astro)");
        const reveal = getComputedStyle(root, "::view-transition-new(root)");
        samples.push({
          x: Number.parseFloat(group.left),
          y: Number.parseFloat(group.top),
          width: Number.parseFloat(group.width),
          height: Number.parseFloat(group.height),
          transform: group.transform,
          oldScale: old.scale,
          nextScale: next.scale,
          duration: Number.parseFloat(reveal.animationDuration),
          radius: Number.parseFloat(reveal.getPropertyValue("--eclipse-spread")),
        });
      }
      return samples;
    });

    expect(frames.length).toBeGreaterThan(2);
    expect(frames.at(-1)?.radius).toBeGreaterThan(frames[0].radius);
    for (const frame of frames) {
      expect(frame.x).toBeCloseTo(bounds.x, 1);
      expect(frame.y).toBeCloseTo(bounds.y, 1);
      expect(frame.width).toBeCloseTo(bounds.width, 1);
      expect(frame.height).toBeCloseTo(bounds.height, 1);
      expect(frame.transform).toBe("none");
      expect(frame.oldScale).toBe("none");
      expect(frame.nextScale).toBe("none");
      expect(frame.duration).toBeGreaterThanOrEqual(1.2);
    }
    expect(await theme.boundingBox()).toEqual(bounds);
  }
});
