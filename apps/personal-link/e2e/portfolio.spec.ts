import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import type { Portfolio } from "../src/shared/portfolio.js";

const password = process.env.TEST_ADMIN_PASSWORD ?? "personal-link-e2e-only";

test("edits bilingual content and privately previews, publishes and restores the portfolio", async ({
  page,
  baseURL,
}) => {
  const suffix = randomUUID().slice(0, 8);
  const title = `Portfólio ${suffix}`;
  const name = `Projeto ${suffix}`;
  const button = (label: string) => page.getByRole("button", { name: label, exact: true });
  const publicPath = "/api/public/portfolio";
  const privatePath = "/api/admin/portfolio";
  const published = async (): Promise<Portfolio> => (await page.request.get(publicPath)).json();
  const prior = await page.request.get(publicPath);

  expect((await page.request.get(privatePath)).status()).toBe(401);
  await page.goto("/admin");
  await expect(page.getByRole("link", { name: "Editar portfólio" })).toHaveCount(0);
  await page.getByLabel("Senha do painel").fill(password);
  await button("Entrar").click();
  await expect(page.getByRole("heading", { name: "Minhas páginas" })).toBeVisible();
  if (await button("Abrir menu").isVisible()) await button("Abrir menu").click();
  await page.getByRole("link", { name: "Editar portfólio" }).click();
  await expect(page).toHaveURL(/\/admin\/portfolio$/u);
  await expect(page.getByRole("heading", { name: "Portfólio" })).toBeVisible();
  await page.getByLabel("Marca", { exact: true }).fill(title);
  const photo = await sharp({
    create: { width: 64, height: 64, channels: 3, background: "#184855" },
  })
    .png()
    .toBuffer();
  await page
    .getByLabel("Enviar foto de perfil")
    .setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: photo });
  await expect(page.getByRole("img", { name: "Foto de perfil" })).toHaveAttribute(
    "src",
    /^data:image\/webp;base64,/u,
  );

  if (process.env.VITE_LEVELUP_SITE_ORIGIN) {
    // The full website has its own build. Exercise the editor's iframe contract
    // against a local test double, without contacting the public portfolio.
    const preview = new URL("/preview", process.env.VITE_LEVELUP_SITE_ORIGIN);
    await page.route(preview.href, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<main></main><script>
      window.addEventListener("message", event => {
        if (event.data.type === "portfolio-draft") document.querySelector("main").textContent = event.data.draft.brand;
      });
      window.parent.postMessage({type:"portfolio-ready"}, ${JSON.stringify(baseURL)});
      </script>`,
      }),
    );
    await button("Simulador").click();
    await expect(page.frameLocator("iframe").getByRole("main")).toHaveText(title);
    await button("Fechar").click();
  }

  await page.getByRole("button", { name: /^Apps/u }).click();
  await button("Adicionar item").click();
  await page.getByLabel("Título (PT)").fill(name);
  await button("Salvar rascunho").click();
  await expect(page.getByRole("alert")).toContainText("ambos os idiomas");
  await page.getByLabel("Título (EN)").fill(`Project ${suffix}`);
  await page.getByLabel("Descrição (PT)").fill("Faz parte da coleção.");
  await page.getByLabel("Descrição (EN)").fill("Part of the collection.");
  await page.getByLabel("Status").selectOption("active");
  await page.getByLabel("Tags separadas por vírgula").fill("React, TypeScript, ");
  await button("Voltar à lista").click();
  const row = page.getByRole("listitem").filter({ hasText: name });
  await row.getByRole("button", { name: /Subir item/u }).click();
  await expect(page.getByRole("listitem").last()).not.toContainText(name);
  await page.getByRole("button", { name: /^Conversação/u }).click();
  await button("Nova intenção").click();
  const id = `custom-${suffix}`;
  await page.getByLabel("Identificador da intenção").fill(id);
  await page.getByLabel("Perguntas e sinônimos (PT)").fill("Aceitam convites?\n    Convite\n");
  await page.getByLabel("Perguntas e sinônimos (EN)").fill("Do you accept invitations?");
  await page.getByLabel("Variações da resposta (PT)").fill("Fale no LinkedIn.");
  await page.getByLabel("Variações da resposta (EN)").fill("Contact us on LinkedIn.");
  await button("Salvar rascunho").click();
  await expect(page.getByRole("status")).toHaveText("Rascunho salvo.");
  if (prior.status() === 404) expect((await page.request.get(publicPath)).status()).toBe(404);
  else expect(await published()).toEqual(await prior.json());
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));

  await button("Publicar portfólio").click();
  await expect(page.getByRole("status")).toHaveText("Portfólio publicado.");
  const version = await published();
  expect(version.brand).toBe(title);
  expect(version.projects.at(-2)).toMatchObject({
    title: { pt: name },
    status: "active",
    tags: ["React", "TypeScript"],
  });
  expect(version.rules.find((item) => item.id === id)?.phrases.pt).toEqual([
    "Aceitam convites?",
    "Convite",
  ]);
  await page.getByRole("button", { name: /^Apps/u }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await row.getByRole("button", { name: /Remover item/u }).click();
  await expect(row).toHaveCount(0);
  await button("Publicar portfólio").click();
  await expect(page.getByRole("status")).toHaveText("Portfólio publicado.");
  expect((await published()).projects.some((item) => item.title.pt === name)).toBe(false);
  page.once("dialog", (dialog) => dialog.accept());
  await button("Restaurar versão anterior").click();
  await expect(page.getByRole("status")).toHaveText("Versão anterior restaurada.");
  expect(await published()).toEqual(version);
  await expect(row).toBeVisible();
  await button("Sair").click();
  await expect(page.getByLabel("Senha do painel")).toBeVisible();
  expect((await page.request.get(privatePath)).status()).toBe(401);
});
