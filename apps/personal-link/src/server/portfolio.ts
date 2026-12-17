import sharp from "sharp";
import type { Entry, Localized, Portfolio, Rule } from "../shared/portfolio.js";
import { isPortfolioUrl } from "../shared/portfolioUrl.js";
import { RequestError } from "./errors.js";
import { object } from "./validation.js";

export function siteFrameSource(value: string | undefined, secure: boolean): string {
  if (!value) return "'none'";
  try {
    const url = new URL(value);
    const local =
      !secure && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
    if (
      (url.protocol === "https:" || local) &&
      url.href === `${url.origin}/` &&
      !/[*;,]/.test(url.hostname)
    ) {
      return url.origin;
    }
  } catch {
    // Invalid preview configuration must not interrupt existing links.
  }
  return "'none'";
}

function text(value: unknown, limit: number, label: string): string {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.trim().length > limit ||
    value.includes("\0") ||
    /\p{Cs}/u.test(value)
  ) {
    throw new RequestError(400, `Informe ${label} com até ${limit} caracteres.`);
  }
  return value.trim();
}

function localized(value: unknown, limit: number, label: string): Localized {
  const { pt, en } = object(value);
  return { pt: text(pt, limit, `${label} (PT)`), en: text(en, limit, `${label} (EN)`) };
}

function list(value: unknown, limit: number, label: string): unknown[] {
  if (!Array.isArray(value) || value.length > limit) {
    throw new RequestError(400, `Informe até ${limit} itens em ${label}.`);
  }
  return value;
}

function identifier(value: unknown, used: Set<string>): string {
  const id = text(value, 64, "um identificador");
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(id) || used.has(id)) {
    throw new RequestError(
      400,
      "Use identificadores únicos com letras, números, hífen ou sublinhado.",
    );
  }
  used.add(id);
  return id;
}

function address(value: unknown, allowContact = false): string {
  if (typeof value !== "string" || !isPortfolioUrl(value, allowContact)) {
    throw new RequestError(400, "Confira o endereço. Use HTTPS ou um caminho local.");
  }
  return value;
}

const imageHeader = "data:image/webp;base64,";
const imageLimit = 512 * 1024;

async function imageSource(value: unknown): Promise<string> {
  if (value === undefined || value === "") return "";
  if (typeof value !== "string" || !value.startsWith(imageHeader)) return address(value);
  const encoded = value.slice(imageHeader.length);
  const buffer = Buffer.from(encoded, "base64");
  if (buffer.length > imageLimit || buffer.toString("base64") !== encoded) {
    throw new RequestError(400, "Envie uma imagem WebP de até 512 KB.");
  }
  try {
    const image = await sharp(buffer, { limitInputPixels: 16_000_000 }).metadata();
    if (image.format === "webp" && (image.pages ?? 1) === 1) return value;
  } catch {
    // An empty or malformed data URL is not a valid WebP.
  }
  throw new RequestError(400, "Envie uma imagem WebP estática válida de até 16 megapixels.");
}

async function entries(value: unknown, label: string, requireUrl = false): Promise<Entry[]> {
  const result: Entry[] = [];
  const used = new Set<string>();
  for (const item of list(value, 100, label)) {
    const row = object(item);
    const { status } = row;
    if (status !== undefined && status !== "live" && status !== "active" && status !== "planned") {
      throw new RequestError(400, "Confira a situação do item.");
    }
    if (requireUrl && !row.url) {
      throw new RequestError(400, "Informe um endereço para cada contato.");
    }
    const image = await imageSource(row.image);
    result.push({
      id: identifier(row.id, used),
      title: localized(row.title, 120, "o título"),
      description: localized(row.description, 3_000, "a descrição"),
      icon: text(row.icon, 64, "o ícone"),
      tags: list(row.tags, 40, "tags").map((tag) => text(tag, 100, "a tag")),
      ...(status ? { status } : {}),
      ...(image ? { image } : {}),
      ...(row.url === undefined || row.url === "" ? {} : { url: address(row.url, true) }),
    });
  }
  return result;
}

function strings(value: unknown, count: number, limit: number, label: string) {
  const { pt, en } = object(value);
  const read = (items: unknown) =>
    list(items, count, label).map((item) => text(item, limit, label));
  return { pt: read(pt), en: read(en) };
}

function rules(value: unknown): Rule[] {
  const used = new Set<string>();
  return list(value, 100, "regras").map((item) => {
    const row = object(item);
    const id = identifier(row.id, used);
    const phrases = strings(row.phrases, 100, 300, "frases");
    const replies = strings(row.replies, 30, 3_000, "respostas");
    const suggestions = strings(row.suggestions, 20, 300, "sugestões");
    if (id !== "fallback" && (!phrases.pt.length || !phrases.en.length)) {
      throw new RequestError(400, `Inclua uma frase em cada idioma para a regra ${id}.`);
    }
    if (!replies.pt.length || !replies.en.length) {
      throw new RequestError(400, `Inclua uma resposta em cada idioma para a regra ${id}.`);
    }
    return { id, phrases, replies, suggestions };
  });
}

// Rebuild the public contract so editor-only properties cannot leak on publication.
export async function readPortfolio(value: unknown): Promise<Portfolio> {
  const data = object(value);
  return {
    brand: text(data.brand, 120, "a marca"),
    owner: text(data.owner, 120, "o nome"),
    portrait: await imageSource(data.portrait),
    bio: localized(data.bio, 3_000, "a biografia"),
    greeting: localized(data.greeting, 300, "a saudação"),
    intro: localized(data.intro, 3_000, "a introdução"),
    projects: await entries(data.projects, "projetos"),
    skills: await entries(data.skills, "skills"),
    contacts: await entries(data.contacts, "contatos", true),
    services: await entries(data.services, "serviços"),
    guides: await entries(data.guides, "guias"),
    shortcuts: await entries(data.shortcuts, "atalhos"),
    rules: rules(data.rules),
  };
}
