import { expect, test } from "@playwright/test";

test.use({ locale: "en-US", reducedMotion: "reduce" });

async function dismiss(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Reject optional" }).click();
}

async function go(page: import("@playwright/test").Page, name: string) {
  const sidebar = page.getByRole("button", { name: "Open sidebar" });
  if (await sidebar.isVisible()) await sidebar.click();
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name, exact: true })
    .click();
}

test("filters and navigates to Apps, Skills, and service details", async ({ page }) => {
  await page.goto("/");
  await dismiss(page);
  await go(page, "Apps");
  await expect(page).toHaveURL("/projects");
  await page.getByRole("button", { name: "Delivered", exact: true }).click();
  await expect(page.getByText("2 items", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Skip The Trip Delivered/ })).toBeVisible();
  await page.getByRole("button", { name: /LevelUp User Delivered/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await go(page, "Skills");
  await expect(page).toHaveURL("/skills");
  await expect(page.getByRole("button", { name: /TypeScript/ })).toBeVisible();
  await go(page, "Services");
  await page.getByRole("link", { name: "QR Code Generator" }).click();
  await expect(page).toHaveURL("/services/qr-code");
  await expect(page.getByRole("heading", { name: "QR Code Generator", exact: true })).toBeVisible();
  await expect(page.getByText("Coming soon", { exact: true })).toBeVisible();
});

test("handles bilingual context locally and keeps history on demand", async ({ page }) => {
  await page.goto("/");
  await dismiss(page);
  const outgoing: string[] = [];
  page.on("request", (request) => {
    outgoing.push(request.url() + " " + (request.postData() ?? ""));
  });
  const field = page.getByRole("textbox", { name: "Message" });
  await field.fill("Quais projetos usam React?");
  await field.press("Enter");
  await expect(
    page.locator(".results").last().getByText("Skip The Trip", { exact: true }),
  ).toBeVisible();
  await field.fill("E qual deles já foi entregue?");
  await field.press("Enter");
  await expect(page.locator(".results").last()).toContainText("Apple");
  await expect(page.locator(".results").last().getByRole("link")).toHaveCount(1);
  await expect(
    page
      .locator(".results")
      .last()
      .getByRole("link", { name: /LevelUp User/ }),
  ).toBeVisible();
  expect(
    outgoing.every((line) => !line.includes("entregue") && !line.includes("Quais projetos")),
  ).toBe(true);
  const sidebar = page.getByRole("button", { name: "Open sidebar" });
  if (await sidebar.isVisible()) await sidebar.click();
  await page.getByRole("button", { name: "History settings" }).click();
  await page.getByRole("checkbox", { name: "Remember on this device" }).check();
  await page.reload();
  if (await sidebar.isVisible()) await sidebar.click();
  await expect(
    page.getByRole("button", { name: "Quais projetos usam React?", exact: true }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Delete chat" }).click();
  if (await sidebar.isVisible()) await sidebar.click();
  await expect(page.getByText("Your conversations will appear here.")).toBeVisible();
});

test("completes a brief and exposes LinkedIn after an explicit selection", async ({ page }) => {
  const localNoon = new Date();
  localNoon.setHours(12, 0, 0, 0);
  await page.clock.setFixedTime(localNoon);
  await page.goto("/");
  await dismiss(page);
  const field = page.getByRole("textbox", { name: "Message" });
  for (const text of [
    "/brief",
    "A portfolio for local artists",
    "A gallery and a contact page",
    "Next month",
  ]) {
    await field.fill(text);
    await field.press("Enter");
  }
  const brief = page.getByRole("textbox", { name: "Briefing" });
  await expect(brief).toHaveValue(/A gallery and a contact page/);
  await brief.focus();
  await expect(brief).toHaveCSS("outline-style", "none");
  await expect(page.locator(".brief")).toHaveCSS("border-top-color", "rgb(121, 101, 140)");
  await expect(page.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute(
    "href",
    /^https:\/\/www\.linkedin\.com/,
  );
});

test("persists privacy preferences and keeps previous URLs available", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Manage" }).click();
  await page.getByRole("checkbox", { name: /Analytics/ }).check();
  await page.getByRole("button", { name: "Save choices" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Privacy choices" }).click();
  await expect(page.getByRole("checkbox", { name: /Analytics/ })).toBeChecked();
  for (const [path, title] of [
    ["/privacy", "Global Privacy Policy"],
    ["/terms", "Terms of Service"],
    ["/missing-page", "Page not found"],
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  }
});

test("serves HTML, API fallback, and hashed assets with their intended cache policies", async ({
  request,
}) => {
  const documentResponse = await request.get("/");
  const entryAsset = (await documentResponse.text()).match(
    /src="\/(assets\/index-[^"]+\.js)"/,
  )?.[1];
  expect(documentResponse.headers()["cache-control"]).toContain("max-age=0");
  expect(entryAsset).toBeTruthy();
  expect((await request.get(`/${entryAsset}`)).headers()["cache-control"]).toBe(
    "public, max-age=31536000, immutable",
  );
  expect((await request.get("/assets/removed-release-chunk.js")).status()).toBe(404);
  expect((await request.get("/api/public/portfolio")).status()).toBe(204);
  expect((await request.get("/preview")).headers()["content-security-policy"]).toBe(
    "frame-ancestors 'none'",
  );
});

test("answers update questions in the visitor's language", async ({ page }) => {
  await page.goto("/");
  await dismiss(page);
  const field = page.getByRole("textbox");
  for (const [question, heading] of [
    ["O que tem de novo?", "Novidades do portfólio"],
    ["What's new?", "Portfolio updates"],
  ]) {
    await field.fill(question);
    await field.press("Enter");
    await expect(page.getByText(heading, { exact: false }).last()).toContainText("TENET MMO");
  }
});

test("explores Danilo's profile through bilingual questions and follow-ups", async ({ page }) => {
  await page.goto("/");
  await dismiss(page);
  const field = page.getByRole("textbox", { name: "Message" });
  await field.fill("Quem é Danilo Moreira?");
  await field.press("Enter");
  await expect(page.getByText(/bacharel em Ciência da Computação/)).toBeVisible();
  await page.getByRole("button", { name: "Curiosidade sobre o Danilo" }).click();
  await expect(page.getByText(/Educação Física pela FMU/)).toBeVisible();
  await expect(page.getByText(/MBA em Fisiologia do Exercício/)).toBeVisible();
  await page.getByRole("button", { name: "O que ele fazia na Apple?" }).click();
  await expect(page.getByText(/Ele testou recursos de Siri e Apple Intelligence/)).toBeVisible();
  await page.getByRole("button", { name: "O que ele fazia antes da Apple?" }).click();
  await expect(page.getByText(/Na Editora Moderna, coordenou/)).toBeVisible();
  await field.fill("What certifications does he have?");
  await field.press("Enter");
  await expect(page.getByText(/360-hour Rocketseat programme/)).toBeVisible();
});
