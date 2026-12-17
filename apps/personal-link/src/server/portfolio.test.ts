import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { initialPortfolio } from "../shared/seed.js";
import { readPortfolio, siteFrameSource } from "./portfolio.js";

const project = initialPortfolio.projects[0];
const rule = initialPortfolio.rules[0];

describe("portfolio validation", () => {
  it("round-trips the initial draft and strips fields outside the public contract", async () => {
    const draft = {
      ...initialPortfolio,
      privateNote: "private",
      projects: initialPortfolio.projects.map((item) => ({ ...item, internal: true })),
    };
    expect(await readPortfolio(draft)).toEqual(initialPortfolio);
  });

  it("supports local paths, HTTPS, contact links and small static WebP images", async () => {
    const picture = await sharp({
      create: { width: 10, height: 10, channels: 3, background: "#abc" },
    })
      .webp()
      .toBuffer();
    const portrait = `data:image/webp;base64,${picture.toString("base64")}`;
    const draft = {
      ...initialPortfolio,
      portrait,
      projects: [{ ...project, url: "/projects", image: "/assets/photo.webp" }],
      contacts: [
        { ...project, id: "email", url: "mailto:hello@example.com" },
        { ...project, id: "phone", url: "tel:+3531234567" },
      ],
    };
    expect(await readPortfolio(draft)).toEqual(draft);
  });

  it("accepts inclusive limits and normalizes whitespace and unused links", async () => {
    const brand = "x".repeat(120);
    const portrait = `/${"p".repeat(2_047)}`;
    const projects = Array.from({ length: 100 }, (_, index) => ({
      ...project,
      id: `X-_${index}`,
      image: "",
      url: "",
    }));
    const result = await readPortfolio({
      ...initialPortfolio,
      brand: ` ${brand} `,
      projects,
      portrait,
    });
    expect(result.brand).toBe(brand);
    expect(result.portrait).toBe(portrait);
    expect(result.projects).toHaveLength(100);
    expect(result.projects[0]).not.toHaveProperty("image");
    expect(result.projects[0]).not.toHaveProperty("url");
  });

  it.each([
    ["projects", "projetos"],
    ["skills", "skills"],
    ["contacts", "contatos"],
    ["services", "serviços"],
    ["guides", "guias"],
    ["shortcuts", "atalhos"],
    ["rules", "regras"],
  ])("identifies which collection needs attention for %s", async (field, label) => {
    await expect(
      readPortfolio({ ...initialPortfolio, [field]: Array(101).fill(project) }),
    ).rejects.toThrow(`100 itens em ${label}`);
  });

  it.each([
    [{ owner: "" }, "nome"],
    [{ brand: "   " }, "marca"],
    [{ bio: { pt: "ok", en: "" } }, "biografia (EN)"],
    [{ intro: { pt: "   ", en: "ok" } }, "introdução (PT)"],
    [{ greeting: { pt: "oi", en: "x".repeat(301) } }, "saudação (EN)"],
    [{ contacts: [{ ...project, icon: "" }] }, "ícone"],
    [{ skills: [{ ...project, title: { pt: "", en: "ok" } }] }, "título (PT)"],
    [{ guides: [{ ...project, description: { pt: "ok", en: "" } }] }, "descrição (EN)"],
    [{ projects: [{ ...project, tags: [0] }] }, "tag"],
    [{ contacts: [{ ...project, url: "" }] }, "endereço para cada contato"],
  ] as const)("returns useful validation feedback #%#", async (change, label) => {
    await expect(readPortfolio({ ...initialPortfolio, ...change })).rejects.toThrow(label);
  });

  it.each([
    { projects: [project, project] },
    { projects: [{ ...project, status: "secret" }] },
    { projects: [{ ...project, id: "../admin" }] },
    { skills: [{ ...project, tags: [0] }] },
    { contacts: [{ ...project, url: "javascript:alert(1)" }] },
    { contacts: [{ ...project, url: "https://private@example.com" }] },
    { contacts: [{ ...project, url: "https://:secret@example.com" }] },
    { contacts: [{ ...project, url: "mailto:x%0A@example.com" }] },
    { contacts: [{ ...project, url: "tel:+" }] },
    { contacts: [{ ...project, url: "mailto:incomplete" }] },
    { contacts: [{ ...project, url: "https://example.com:bad/" }] },
    { projects: [{ ...project, image: "mailto:x@example.com" }] },
    { projects: [{ ...project, image: "data:image/svg+xml;base64,YQ==" }] },
    { portrait: "//other.example/look" },
    { portrait: `/${"p".repeat(2_048)}` },
    { portrait: "/images/invalid path" },
    { portrait: "/\\foreign.example" },
    { portrait: "http://example.com/image.jpg" },
    { portrait: "data:image/webp;base64,YQ==" },
    { portrait: "data:image/webp;base64,AA=" },
    { portrait: `data:image/webp;base64,${"A".repeat(700_000)}` },
    { bio: { pt: "ok", en: "" } },
    { brand: "x".repeat(121) },
    { owner: "name\0" },
    { owner: "name\ud800" },
    { rules: [rule, rule] },
    { rules: [{ ...rule, phrases: { pt: [], en: ["test"] } }] },
    { rules: [{ ...rule, phrases: { pt: ["teste"], en: [] } }] },
    { rules: [{ ...rule, replies: { pt: [], en: ["test"] } }] },
    { rules: [{ ...rule, replies: { pt: ["teste"], en: [] } }] },
  ])("rejects unsafe or incomplete content #%#", async (change) => {
    await expect(readPortfolio({ ...initialPortfolio, ...change })).rejects.toMatchObject({
      status: 400,
    });
  });
});

describe("portfolio preview CSP", () => {
  it("limits frames to the configured site origin or local development", () => {
    expect(siteFrameSource("https://site.example/", true)).toBe("https://site.example");
    expect(siteFrameSource("http://127.0.0.1:5173", false)).toBe("http://127.0.0.1:5173");
    expect(siteFrameSource("http://localhost:5173", false)).toBe("http://localhost:5173");
    expect(siteFrameSource("http://site.example", false)).toBe("'none'");
    for (const value of [
      undefined,
      "invalid",
      "https://*.example",
      "https://a,b",
      "https://site.example/path",
      "https://admin@site.example",
      "http://127.0.0.1:5173",
    ]) {
      expect(siteFrameSource(value, true)).toBe("'none'");
    }
  });
});
