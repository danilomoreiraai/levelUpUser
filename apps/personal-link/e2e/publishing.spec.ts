import { randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import sharp from "sharp";
import type { Presentation } from "../src/shared/contracts.js";

const password = process.env.TEST_ADMIN_PASSWORD ?? "personal-link-e2e-only";

async function backgroundBrightness(page: Page): Promise<number> {
  const pixel = await page.screenshot({
    clip: { x: 12, y: 12, width: 1, height: 1 },
    scale: "css",
  });
  const [red] = await sharp(pixel).raw().toBuffer();
  return red;
}

test("edits, previews and publishes a shareable page on the visitor's local theme", async ({
  page,
  browser,
  baseURL,
}) => {
  const slug = `demo-${randomUUID()}`;
  const publicPath = `/${slug}`;
  const apiPath = `/api/public/pages/${slug}`;
  const image = await sharp({
    create: { width: 80, height: 48, channels: 3, background: "#080808" },
  })
    .png()
    .toBuffer();

  const admin = await page.goto("/admin");
  expect(admin?.headers()["cache-control"]).toContain("no-store");
  const js = await page.locator("script[type=module]").getAttribute("src");
  if (!js) throw new Error("Missing generated module");
  const staticResponse = await page.request.get(js);
  expect(staticResponse.status()).toBe(200);
  expect(staticResponse.headers()["cache-control"]).toContain("immutable");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await expect(page.getByRole("heading", { name: "Painel de páginas de links" })).toBeVisible();
  const expand = page.getByRole("button", { name: "Abrir menu" });
  if (await expand.isVisible()) await expand.click();
  const collapse = page.getByRole("button", { name: "Recolher menu" });
  await expect(collapse).toHaveAttribute("aria-expanded", "true");
  await collapse.click();
  await expect(expand).toHaveAttribute("aria-expanded", "false");
  await expand.click();

  const portfolioOrigin = process.env.VITE_LEVELUP_SITE_ORIGIN;
  if (portfolioOrigin) {
    const navigation = page.getByRole("navigation", { name: "Navegação do LevelUp User" });
    await expect(navigation.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      `${portfolioOrigin}/`,
    );
    await expect(navigation.getByRole("link", { name: "Projects" })).toHaveAttribute(
      "href",
      `${portfolioOrigin}/projects`,
    );
    await expect(navigation.getByRole("link", { name: "Services" })).toHaveAttribute(
      "href",
      `${portfolioOrigin}/services`,
    );
  }
  await expect(page.getByRole("button", { name: "Entrar" })).toHaveCSS(
    "background-color",
    "rgb(254, 59, 98)",
  );
  const passwordInput = page.getByLabel("Senha do painel");
  await passwordInput.focus();
  await expect(passwordInput).toHaveCSS("outline-style", "none");
  await expect(passwordInput).toHaveCSS("border-top-color", "rgb(233, 194, 208)");
  await page.getByLabel("Senha do painel").fill("definitely-incorrect");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("alert")).toContainText("Senha incorreta.");

  await page.getByLabel("Senha do painel").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Minhas páginas" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Áreas do painel" }).getByRole("link", {
      name: "Páginas de links",
    }),
  ).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Nova página" }).click();
  await page.getByLabel("Endereço da página").fill(slug);
  await page.getByRole("button", { name: "Criar página" }).click();
  await expect(page.getByRole("heading", { name: "Editar página" })).toBeFocused();

  const preview = page.getByRole("region", { name: "Prévia da página de links" });
  const lightPreviewSwitch = preview.getByRole("button", { name: "Tema claro" });
  if (await lightPreviewSwitch.isVisible()) await lightPreviewSwitch.click();
  await expect(preview).toHaveAttribute("data-theme", "light");
  const overlay = () =>
    preview.evaluate((surface) => getComputedStyle(surface, "::after").backgroundColor);
  expect(await overlay()).toBe("rgba(0, 0, 0, 0)");
  await expect(page.getByRole("radio", { name: "Original" })).toBeChecked();
  await expect(preview).toHaveAttribute("data-preset", "original");
  const placeholder = preview.locator(".original-avatar--placeholder");
  await expect(placeholder).toBeVisible();
  await expect(preview.locator("img.original-avatar")).toHaveCount(0);
  const originalBackground = preview.locator(".original-background img");
  await expect
    .poll(() => originalBackground.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await page.getByRole("slider", { name: "Desfoque do fundo" }).fill("6");
  await expect(originalBackground).toHaveCSS("filter", "blur(6px)");
  for (const [label, palette] of [
    ["Neutro", "neutral"],
    ["Sálvia", "sage"],
    ["Crepúsculo", "dusk"],
  ]) {
    await page.getByRole("radio", { name: label }).check();
    await expect(preview).toHaveAttribute("data-preset", palette);
    await expect(placeholder).toBeVisible();
    await expect(preview.locator(".original-theme-knob")).toBeVisible();
    await expect(originalBackground).toHaveCSS("filter", "blur(6px)");
  }
  await page.getByRole("radio", { name: "Original" }).check();

  await page.getByLabel("Nome de usuário (@)").fill("atelier-ficticio");
  await expect(page.getByRole("button", { name: "Buscar foto do Instagram" })).toBeDisabled();
  await expect(page.getByText("Ative a integração da Meta", { exact: false })).toBeVisible();
  await expect(placeholder).toBeVisible();
  const upload = { name: "fundo-ficticio.png", mimeType: "image/png", buffer: image };
  await page.getByLabel("Foto de perfil", { exact: true }).setInputFiles(upload);
  await expect(preview.locator("img.original-avatar")).toHaveCSS("border-radius", "50%");
  await expect(preview.locator("img.original-avatar")).toHaveCSS("border-top-width", "2px");
  await page.getByLabel("Imagem de fundo", { exact: true }).setInputFiles(upload);
  const blur = page.getByRole("slider", { name: "Desfoque do fundo" });
  await expect(blur).toBeEnabled();
  await blur.fill("12");
  await expect.poll(overlay).toBe("rgba(255, 255, 255, 0.5)");
  await page.getByRole("button", { name: "Adicionar link" }).click();
  await page.getByLabel("Título do link 1").fill("Meu site");
  await page.getByLabel("URL do link 1").fill("google.com");
  await page.getByLabel("URL do link 1").press("Tab");
  await expect(page.getByLabel("URL do link 1")).toHaveValue("https://google.com/");
  await page.getByRole("button", { name: "Adicionar link" }).click();
  await page.getByLabel("Título do link 2").fill("Portfólio");
  await page.getByLabel("URL do link 2").fill("https://example.com/portfolio");
  await page.getByRole("button", { name: "Subir link 2" }).click();
  await expect(page.getByLabel("Título do link 1")).toHaveValue("Portfólio");
  await page.getByRole("button", { name: "Adicionar rede social" }).click();
  await page
    .getByRole("combobox", { name: "Rede social 1", exact: true })
    .selectOption("instagram");
  await page.getByLabel("URL da rede social 1").fill("example.com/social");

  await expect(preview.getByRole("heading", { name: "@atelier-ficticio" })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  await expect(preview.locator(".link-background")).toHaveCSS("filter", "blur(12px)");
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(page.getByText("Rascunho salvo.", { exact: true })).toBeVisible();
  expect((await page.request.get(apiPath)).status()).toBe(404);
  const privatePage = await page.request.get(publicPath);
  expect(privatePage.status()).toBe(404);
  expect(privatePage.headers()["cache-control"]).toContain("no-store");

  await page.getByRole("button", { name: "Publicar página" }).click();
  await expect(page.getByText("Página publicada.", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: `${baseURL}${publicPath}` })).toBeVisible();
  await page.getByRole("button", { name: "Copiar link" }).click();
  await expect(page.getByText("Link copiado.", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${baseURL}${publicPath}`);
  const publication = (await (await page.request.get(apiPath)).json()) as Presentation;
  expect(publication).toMatchObject({ handle: "atelier-ficticio", blur: 12, preset: "original" });
  const initialBackground = publication.backgroundUrl;
  const initialAvatar = publication.avatarUrl;
  if (!initialBackground || !initialAvatar) throw new Error("Missing uploaded images");
  expect((await page.request.get(initialBackground)).status()).toBe(200);

  for (const visitor of [
    {
      timezoneId: "Europe/Dublin",
      initial: "light",
      switchTo: "Tema escuro",
      opposite: "dark",
      hoursToBoundary: 6,
    },
    {
      timezoneId: "Asia/Tokyo",
      initial: "dark",
      switchTo: "Tema claro",
      opposite: "light",
      hoursToBoundary: 9,
    },
  ]) {
    const context = await browser.newContext({
      baseURL,
      timezoneId: visitor.timezoneId,
      viewport: page.viewportSize() ?? undefined,
    });
    try {
      const publicPage = await context.newPage();
      await publicPage.clock.install({ time: new Date("2026-11-25T12:00:00Z") });
      const response = await publicPage.goto(publicPath);
      expect(response?.status()).toBe(200);
      expect(response?.headers()["cache-control"]).toContain("no-store");
      const surface = publicPage.getByRole("main");
      await expect(surface.getByRole("heading", { name: "@atelier-ficticio" })).toBeVisible();
      await expect(surface).toHaveAttribute("data-theme", visitor.initial);
      if (visitor.initial === "light") {
        await expect.poll(() => backgroundBrightness(publicPage)).toBeGreaterThan(125);
        await expect.poll(() => backgroundBrightness(publicPage)).toBeLessThan(140);
      } else {
        await expect.poll(() => backgroundBrightness(publicPage)).toBeLessThan(20);
      }
      await expect(surface.locator("img.original-avatar")).toHaveCSS("border-radius", "50%");
      await expect(surface.locator("img.original-avatar")).toHaveCSS("border-top-width", "2px");
      await expect(surface.locator("footer")).toHaveText(
        "@atelier-ficticio 2026. Todos os direitos reservados.",
      );
      await expect(surface.getByRole("link", { name: "Meu site" })).toHaveAttribute(
        "href",
        "https://google.com/",
      );
      await expect(surface.getByRole("link", { name: "Instagram" })).toHaveAttribute(
        "href",
        "https://example.com/social",
      );
      await surface.getByRole("button", { name: visitor.switchTo }).click();
      await expect(surface).toHaveAttribute("data-theme", visitor.opposite);
      await expect(surface.getByRole("button")).toHaveCount(1);
      await publicPage.reload();
      await expect(surface).toHaveAttribute("data-theme", visitor.initial);

      await surface.getByRole("button", { name: visitor.switchTo }).click();
      await surface.getByRole("button").click();
      await publicPage.clock.fastForward(visitor.hoursToBoundary * 60 * 60 * 1_000);
      await expect(surface).toHaveAttribute("data-theme", visitor.initial);
      await publicPage.reload();
      await expect(surface).toHaveAttribute("data-theme", visitor.opposite);
      if (visitor.timezoneId === "Europe/Dublin") {
        await publicPage.clock.setSystemTime(new Date("2026-12-31T23:59:00Z"));
        await publicPage.reload();
        await expect(surface.locator("footer")).toHaveText(
          "@atelier-ficticio 2026. Todos os direitos reservados.",
        );
        await publicPage.clock.fastForward(60_000);
        await expect(surface.locator("footer")).toHaveText(
          "@atelier-ficticio 2027. Todos os direitos reservados.",
        );
      }
    } finally {
      await context.close();
    }
  }

  await page.getByLabel("Nome de usuário (@)").fill("atelier-renomeado");
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(page.getByText("Rascunho salvo.", { exact: true })).toBeVisible();
  expect(await (await page.request.get(apiPath)).json()).toMatchObject({
    handle: "atelier-ficticio",
  });
  await page.getByRole("button", { name: "Publicar alterações" }).click();
  await expect(page.getByText("Página publicada.", { exact: true })).toBeVisible();
  expect(await (await page.request.get(apiPath)).json()).toMatchObject({
    handle: "atelier-renomeado",
  });

  await page.getByRole("button", { name: "Despublicar página" }).click();
  await expect(page.getByText("Página despublicada.", { exact: true })).toBeVisible();
  for (const url of [publicPath, apiPath, initialAvatar, initialBackground]) {
    expect((await page.request.get(url)).status()).toBe(404);
  }

  await page.getByRole("button", { name: "Minhas páginas" }).click();
  const search = page.getByRole("searchbox", { name: "Buscar páginas" });
  await search.fill(slug);
  const savedPages = page.getByRole("region", { name: "Páginas salvas" });
  const card = savedPages.getByRole("button", { name: new RegExp(slug) });
  await expect(savedPages.getByRole("button")).toHaveCount(1);
  await card.click();
  await expect(page.getByRole("heading", { name: "Editar página" })).toBeVisible();
  await page.getByRole("button", { name: "Minhas páginas" }).click();
  await expect(search).toHaveValue(slug);
  await expect(card).toBeVisible();
});

test("shares single-page editing without granting administrator access", async ({
  page,
  browser,
  baseURL,
}) => {
  const slug = `cliente-${randomUUID()}`;
  const publicPath = `/api/public/pages/${slug}`;
  await page.goto("/admin");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByLabel("Senha do painel").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.getByRole("button", { name: "Nova página" }).click();
  await page.getByLabel("Endereço da página").fill(slug);
  await page.getByRole("button", { name: "Criar página" }).click();
  await page.getByRole("button", { name: "Gerar link de edição" }).click();

  const address = page.getByLabel("Endereço de edição do cliente");
  await expect(address).toHaveValue(/\/edit\/[\da-f-]{36}#[\w-]{43}$/u);
  const clientLink = await address.inputValue();
  await page.getByRole("button", { name: "Copiar link de edição" }).click();
  await expect(page.getByText("Link de edição copiado.", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(clientLink);

  const viewport = page.viewportSize() ?? undefined;
  const client = await browser.newContext({ baseURL, viewport });
  try {
    const editor = await client.newPage();
    await editor.goto(clientLink);
    await expect(editor.getByRole("heading", { name: "Editar página" })).toBeFocused();
    await expect(editor).toHaveURL(new URL(clientLink).href.split("#")[0]);
    await expect(editor.getByRole("button", { name: "Gerar link de edição" })).toHaveCount(0);
    await expect(editor.getByLabel("Senha do painel")).toHaveCount(0);
    expect((await editor.request.get("/api/admin/pages")).status()).toBe(401);

    await editor.getByLabel("Nome de usuário (@)").fill("@cliente-ficticio");
    await editor.getByRole("button", { name: "Adicionar link" }).click();
    await editor.getByLabel("Título do link 1").fill("Meu site");
    await editor.getByLabel("URL do link 1").fill("google.com");
    await editor.getByRole("button", { name: "Publicar página" }).click();
    await expect(editor.getByText("Página publicada.", { exact: true })).toBeVisible();
    expect(await (await editor.request.get(publicPath)).json()).toMatchObject({
      handle: "cliente-ficticio",
      links: [{ label: "Meu site", url: "https://google.com/" }],
    });

    await editor.reload();
    await expect(editor.getByLabel("Nome de usuário (@)")).toHaveValue("cliente-ficticio");
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Revogar link de edição" }).click();
    await expect(page.getByText("Link de edição revogado.", { exact: true })).toBeVisible();

    const unavailable = editor.getByRole("heading", { name: "Link de edição indisponível" });
    await editor.reload();
    await expect(unavailable).toBeVisible();
    await editor.goto(clientLink);
    await expect(unavailable).toBeVisible();
    expect((await editor.request.get(publicPath)).status()).toBe(200);
  } finally {
    await client.close();
  }
});

test("imports a photo using an Instagram profile link without changing the displayed handle", async ({
  page,
}) => {
  const slug = `instagram-${randomUUID().slice(0, 8)}`;
  const profileUrl = "https://www.instagram.com/pessoa.exemplo/?igsh=sample";
  const photo = await sharp({
    create: { width: 40, height: 40, channels: 3, background: "#123456" },
  })
    .webp()
    .toBuffer();
  const image = `data:image/webp;base64,${photo.toString("base64")}`;
  await page.route("**/api/admin/pages/*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      json: { ...(await response.json()), instagramLookupAvailable: true },
    });
  });
  await page.route("**/api/admin/pages/*/instagram-avatar", async (route) => {
    expect(route.request().postDataJSON()).toEqual({ profileUrl });
    await route.fulfill({ json: { image } });
  });

  await page.goto("/admin");
  await page.getByLabel("Senha do painel").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.getByRole("button", { name: "Nova página" }).click();
  await page.getByLabel("Endereço da página").fill(slug);
  await page.getByRole("button", { name: "Criar página" }).click();
  await page.getByLabel("Nome de usuário (@)").fill("@meu-projeto");
  await page.getByLabel("Link do perfil no Instagram").fill(profileUrl);
  await page.getByRole("button", { name: "Buscar foto do Instagram" }).click();

  const preview = page.getByRole("region", { name: "Prévia da página de links" });
  const portrait = preview.locator("img.original-avatar");
  await expect(portrait).toHaveAttribute("src", image);
  await expect(preview.getByRole("heading", { name: "@meu-projeto" })).toBeVisible();
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(portrait).toHaveAttribute("src", /\/api\/admin\/pages\/.*\/media\//u);
  await expect(page.getByLabel("Nome de usuário (@)")).toHaveValue("meu-projeto");
});
