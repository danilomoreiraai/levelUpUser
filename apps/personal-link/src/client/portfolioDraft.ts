import type { Entry, Portfolio, Rule } from "../shared/portfolio";
import { isPortfolioUrl } from "../shared/portfolioUrl";

export const collections = {
  projects: "Apps",
  skills: "Skills",
  services: "Serviços",
  contacts: "Contatos",
  shortcuts: "Atalhos",
  guides: "Explorar",
  rules: "Conversação",
} as const;

export type Collection = keyof typeof collections;
export type Section = Collection | "identity";

export const ruleLabels = new Map([
  ["projects", "Projetos"],
  ["skills", "Competências"],
  ["services", "Serviços"],
  ["contacts", "Contato comercial"],
  ["socials", "Redes sociais"],
  ["about", "Sobre"],
  ["hello", "Saudações"],
  ["thanks", "Agradecimentos"],
  ["help", "Ajuda"],
  ["brief", "Briefing"],
  ["fallback", "Dúvidas fora do escopo"],
]);

export function newRule(): Rule {
  return {
    id: "",
    phrases: { pt: [], en: [] },
    replies: { pt: [], en: [] },
    suggestions: { pt: [], en: [] },
  };
}

export function newEntry(section: Section): Entry {
  return {
    id: crypto.randomUUID(),
    title: { pt: "", en: "" },
    description: { pt: "", en: "" },
    tags: [],
    icon: section === "guides" || section === "shortcuts" ? "help" : section,
    status: section === "projects" || section === "services" ? "planned" : undefined,
  };
}

function lines(value: string[]) {
  return value.map((line) => line.trim()).filter(Boolean);
}

function bilingual(value: Rule["phrases"]) {
  return { pt: lines(value.pt), en: lines(value.en) };
}

function entries(value: Entry[]) {
  return value.map((item) => ({ ...item, tags: lines(item.tags) }));
}

export function normalizePortfolio(draft: Portfolio): Portfolio {
  return {
    ...draft,
    projects: entries(draft.projects),
    skills: entries(draft.skills),
    contacts: entries(draft.contacts),
    services: entries(draft.services),
    guides: entries(draft.guides),
    shortcuts: entries(draft.shortcuts),
    rules: draft.rules.map((rule) => ({
      id: rule.id.trim(),
      phrases: bilingual(rule.phrases),
      replies: bilingual(rule.replies),
      suggestions: bilingual(rule.suggestions),
    })),
  };
}

function validResource(value = "", image = false) {
  if (!value) return true;
  if (image && /^data:image\/webp;base64,[\w+/]+=*$/u.test(value)) return true;
  return isPortfolioUrl(value, !image);
}

export function draftIssue(
  draft: Portfolio,
): { section: Section; message: string; index?: number } | null {
  if (!validResource(draft.portrait, true)) {
    return {
      section: "identity",
      message: "Confira a URL da foto de perfil. Use HTTPS ou um caminho local.",
    };
  }
  for (const language of ["pt", "en"] as const) {
    if (
      ![
        draft.brand,
        draft.owner,
        draft.bio[language],
        draft.greeting[language],
        draft.intro[language],
      ].every((text) => text.trim())
    ) {
      return { section: "identity", message: "Complete a identidade em português e inglês." };
    }
  }

  for (const section of Object.keys(collections) as Collection[]) {
    const ids = new Set<string>();
    for (const [index, item] of draft[section].entries()) {
      if (!/^[\da-zA-Z][\da-zA-Z_-]{0,63}$/u.test(item.id) || ids.has(item.id)) {
        return {
          section,
          index,
          message:
            "Use um identificador exclusivo com letras simples, números, hífen ou sublinhado.",
        };
      }
      ids.add(item.id);
      if ("phrases" in item) {
        if (
          (["pt", "en"] as const).some(
            (key) =>
              !item.replies[key].length || (item.id !== "fallback" && !item.phrases[key].length),
          )
        ) {
          return {
            section,
            index,
            message:
              "Preencha as perguntas e respostas em ambos os idiomas. A regra de dúvidas fora do escopo só precisa de respostas.",
          };
        }
      } else {
        if (
          ![item.title.pt, item.title.en, item.description.pt, item.description.en].every((text) =>
            text.trim(),
          )
        ) {
          return { section, index, message: "Preencha o título e o texto em ambos os idiomas." };
        }
        if (
          !validResource(item.image, true) ||
          !validResource(item.url) ||
          (section === "contacts" && !item.url)
        ) {
          return {
            section,
            index,
            message:
              "Confira os links do item. Use HTTPS ou um caminho local e informe um endereço para cada contato.",
          };
        }
      }
    }
  }
  return null;
}
