import type { Entry, Locale, Portfolio } from "@/data/portfolio";

type Catalog = "contacts" | "socials" | "projects" | "skills" | "services";
type Topic = Exclude<Catalog, "socials">;

/** Serializable state for one thread. projectId is a one-turn composer selection. */
export type Context = {
  projectId?: string;
  locale?: Locale;
  topic?: Catalog;
  shown?: string[];
  briefing?: string[];
  lastRule?: string;
  variation?: number;
};

type Response = {
  locale: Locale;
  intent: string;
  intents: string[];
  matched: string[];
  text: string;
  items: Entry[];
  suggestions: string[];
  context: Context;
  brief?: string;
};

const commands = new Map([
  ["/apps", "projects"],
  ["/projects", "projects"],
  ["/skills", "skills"],
  ["/contact", "contacts"],
  ["/socials", "socials"],
  ["/about", "about"],
  ["/help", "help"],
  ["/services", "services"],
  ["/brief", "brief"],
]);

// Keep authored copy and specializations in the portfolio. These expressions
// cover grammar shared across different portfolios, including inflections.
const statuses = {
  live: "entregue|entregues|entregou|entreguei|entregas|pronto|prontos|finalizado|finalizados|concluido|concluidos|publicado|publicados|lancado|lancados|no ar|em producao|live|shipped|delivered|done|finished|complete|completed|released|launched|published|in production",
  active:
    "em andamento|em desenvolvimento|em progresso|ativo|ativos|desenvolvendo|trabalhando|construindo|in development|under development|in progress|ongoing|active|working on|building now|work in progress",
  planned:
    "planejado|planejados|planejando|planejamento|ideias|conceitos|em breve|futuros|previstos|planned|planning|ideas|concepts|upcoming|coming soon|future projects",
};

const catalogs: Catalog[] = ["projects", "skills", "services", "contacts", "socials"];
const isCatalog = (name: string): name is Catalog => catalogs.some((id) => id === name);
const unique = <T>(values: T[]) => [...new Set(values)];

const aliasesById = new Map([
  ["services:qrCode", ["qr code", "qr", "código qr"]],
  ["services:linkPage", ["link page", "página de link", "link na bio", "link in bio"]],
  ["services:urlShortener", ["encurtador", "shortener", "short links"]],
  [
    "projects:astro",
    ["astrologia", "astrology", "oráculo das deusas", "altar dos ciclos", "o céu em você"],
  ],
  [
    "projects:tenet",
    ["jogo", "jogos", "game", "games", "mmorpg", "mmo", "mythology multiverse online"],
  ],
  ["contacts:instagram", ["insta", "danilomoreiraai"]],
  ["contacts:x", ["twitter"]],
]);

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9+#]+/g, " ")
    .trim();
}

// Bounded Damerau distance for a single typo. Never fuzzy-match short
// commands, links, or arbitrary fragments inside words.
function near(a: string, b: string) {
  if (
    Math.min(a.length, b.length) < 4 ||
    Math.max(a.length, b.length) < 5 ||
    Math.abs(a.length - b.length) > 1 ||
    a[0] !== b[0]
  )
    return false;
  let i = 1;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) {
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
  }
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}

type Match = {
  kind: "rule" | "status" | "tag" | Topic;
  id: string;
  start: number;
  end: number;
  term: string;
  negative: boolean;
  locale?: Locale;
};

function parse(input: string, data: Portfolio) {
  const words = normalize(input.replace(/[,;!?\n]|\.(?:\s|$)/g, " boundary ")).split(" ");
  let negative = false;
  const negated = words.map((word, i) => {
    if (
      /^(boundary|mas|but|porem|instead|prefiro|quero|only|so|apenas|and|e)$/.test(word) &&
      !/^(nao|dont)$/.test(words[i - 1])
    )
      negative = false;
    if (
      /^(nao|nem|sem|menos|exceto|not|dont|nope|without|except|excluding|ignore)$/.test(word) ||
      (word === "nada" && words[i + 1] === "de") ||
      (word === "no" && /^(socials|contact|projects|skills|services)$/.test(words[i + 1]))
    ) {
      negative = !/^(apenas|so|only|just)$/.test(words[i + 1]);
    }
    return negative;
  });
  const hits: Match[] = [];
  const exact = new Set<number>();
  function add(kind: Match["kind"], id: string, phrase: string, locale?: Locale) {
    const key = normalize(phrase);
    if (!key) return;
    const tokens = key.split(" ");
    for (let i = 0; i <= words.length - tokens.length; i++) {
      if (tokens[0] !== words[i] && !(tokens.length === 1 && near(tokens[0], words[i]))) continue;
      if (tokens.length > 1 && !tokens.every((t, j) => words[i + j] === t)) continue;
      if (tokens[0] === words[i]) for (let j = 0; j < tokens.length; j++) exact.add(i + j);
      hits.push({
        kind,
        id,
        start: i,
        end: i + tokens.length,
        term: key,
        negative: negated[i],
        locale,
      });
    }
  }

  for (const rule of data.rules) {
    for (const locale of ["pt", "en"] as const) {
      for (const term of rule.phrases[locale]) add("rule", rule.id, term, locale);
    }
  }
  for (const shortcut of data.shortcuts) {
    for (const locale of ["pt", "en"] as const) {
      if (
        normalize(input) === normalize(shortcut.title[locale]) &&
        data.rules.some((r) => r.id === shortcut.id)
      ) {
        add("rule", shortcut.id, shortcut.title[locale], locale);
      }
    }
  }
  for (const [status, terms] of Object.entries(statuses)) {
    for (const term of terms.split("|")) add("status", status, term);
  }
  for (const kind of ["projects", "contacts", "services", "skills"] as const) {
    for (const entry of data[kind]) {
      const aliases = new Set([
        entry.title.en,
        entry.title.pt,
        entry.id,
        ...(aliasesById.get(`${kind}:${entry.id}`) ?? []),
      ]);
      if (kind === "projects") {
        for (const word of normalize(entry.title.en + " " + entry.title.pt).split(" ")) {
          if (
            word.length >= 4 &&
            !/^(user|online|service|website|site|servico|plataforma|platform)$/.test(word)
          )
            aliases.add(word);
        }
      }
      for (const alias of aliases) {
        if (alias.length > 1 || normalize(input) === normalize(alias)) add(kind, entry.id, alias);
      }
    }
  }
  for (const tag of unique(data.projects.flatMap((entry) => entry.tags))) {
    if (!/^(portfolio|services|product|planning)$/i.test(tag)) add("tag", normalize(tag), tag);
  }

  // Prefer a complete title/phrase over a shorter rule inside that span
  // (e.g. "Service" inside a project's name). Keep orthogonal filters.
  const spans = new Map<string, Match>();
  const matches = hits
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .filter((hit) => {
      if (exact.has(hit.start) && hit.end === hit.start + 1 && hit.term !== words[hit.start])
        return false;
      const covered = (kind: string) => {
        const prior = spans.get(kind);
        return prior && prior.end >= hit.end && (prior.start < hit.start || prior.end > hit.end);
      };
      if (covered(hit.kind) || (hit.kind === "rule" && covered("projects"))) return false;
      spans.set(hit.kind, hit);
      return true;
    });
  return matches;
}

function detectLanguage(query: string, fallback: Locale, matches: Match[]): Locale {
  if (/\b(in english|em ingles)\b/.test(query)) return "en";
  if (/\b(in portuguese|em portugues)\b/.test(query)) return "pt";
  const pt = query.match(
    /\b(oi|ola|mostrar?|mostre|quero|tem|meu|seu|seus|voc[eê]s?|ele|sobre|qual|quais|quem|como|onde|posso|ja|e|em|com|os|ao|deles|isso|nao|da|de|para|por|sua|entregues?|ativos?|planejados?|andamento|agora|usam|contato|projetos?|redes|obrigad[oa]|segund[oa]|primeir[oa]|detalhes|fale|mais)\b/g,
  );
  const en = query.match(
    /\b(hello|hey|can|i|you|your|his|he|which|who|how|where|when|what|whats|and|with|in|of|these|those|them|about|tell|show|please|use|projects?|contact|shipped|delivered|planned|working|active|thanks|first|second|details|more)\b/g,
  );
  const diff = (pt?.length ?? 0) - (en?.length ?? 0);
  if (diff) return diff > 0 ? "pt" : "en";
  const votes = unique(matches.flatMap((m) => (m.locale ? [m.locale] : [])));
  return votes.length === 1 ? votes[0] : fallback;
}

function entries(data: Portfolio, kind: Catalog) {
  if (kind === "contacts")
    return [...data.contacts].sort(
      (a, b) => Number(b.id === "linkedin") - Number(a.id === "linkedin"),
    );
  if (kind === "socials") return data.contacts.filter((e) => !/^(tel:|mailto:)/i.test(e.url ?? ""));
  return data[kind];
}

function ordinal(query: string, length: number) {
  const index = [
    "primeir[oa]|first|1st",
    "segund[oa]|second|2nd",
    "terceir[oa]|third|3rd",
    "quart[oa]|fourth|4th",
    "quint[oa]|fifth|5th",
    "sext[oa]|sixth|6th",
  ].findIndex((term) => new RegExp(`\\b(${term})\\b`).test(query));
  if (index >= 0) return index;
  if (/\b(ultim[oa]|last)\b/.test(query)) return length - 1;
  const number = query.match(/^(?:o |a |numero |number |#)?(\d+)$/);
  return number ? Number(number[1]) - 1 : undefined;
}

function briefing(input: string, data: Portfolio, previous: Context, result: Response) {
  const pt = result.locale === "pt";
  const questions = pt
    ? [
        "O que você quer construir e para quem?",
        "Quais funcionalidades são essenciais?",
        "Qual é o prazo desejado?",
      ]
    : [
        "What do you want to build and who is it for?",
        "Which features are essential?",
        "When would you like it ready?",
      ];
  const cancel = pt ? "Cancelar" : "Cancel";
  const fields = previous.briefing ?? [];
  if (/^(cancelar|cancela|cancel|parar|sair|stop|exit|abort)$/.test(normalize(input))) {
    result.text = pt ? "Briefing cancelado." : "Brief cancelled.";
    result.suggestions = [];
    return result;
  }
  const answers = previous.briefing && input.trim() ? [...fields, input.trim()] : fields;
  if (answers.length < questions.length) {
    result.context.briefing = answers;
    result.text = [!previous.briefing && result.text, questions[answers.length]]
      .filter(Boolean)
      .join(" ");
    result.suggestions = [cancel];
    return result;
  }
  const labels = pt ? ["Objetivo", "Funcionalidades", "Prazo"] : ["Goal", "Features", "Timeline"];
  result.brief = labels.map((label, i) => `${label}: ${answers[i]}`).join("\n");
  result.items = data.contacts.filter((c) => c.id === "linkedin" && c.url);
  result.text = result.items.length
    ? pt
      ? "Copie o briefing e envie pelo LinkedIn quando quiser."
      : "Copy this brief and share it on LinkedIn when you’re ready."
    : pt
      ? "Seu briefing está pronto para copiar."
      : "Your brief is ready to copy.";
  result.suggestions = [];
  return result;
}

function matchesEntry(hits: Match[], id: string) {
  const wanted = hits.filter((m) => !m.negative);
  return (
    (!wanted.length || wanted.some((m) => m.id === id)) &&
    !hits.some((m) => m.id === id && m.negative)
  );
}

function filterProjects(rows: Entry[], matches: Match[], query: string, data: Portfolio) {
  const tags = matches.filter((m) => m.kind === "tag");
  // An owner can add a skill before any project uses it. Its name must
  // still narrow a project search to zero results rather than return all.
  for (const skill of matches.filter((m) => m.kind === "skills")) {
    if (tags.some((m) => m.start === skill.start)) continue;
    const entry = data.skills.find((e) => e.id === skill.id);
    if (entry) tags.push({ ...skill, id: normalize(entry.title.en) });
  }
  if (
    !tags.length &&
    /\b(usam|using|built with|use|feitos? com|projects with|projetos com) \w+/.test(query) &&
    !matches.some((m) => m.kind === "projects") &&
    !/\b(links?|urls?)\b/.test(query)
  )
    return [];
  const excluded = tags.filter((t) => t.negative);
  const wanted = tags.filter((t) => !t.negative);
  return rows.filter((row) => {
    const names = row.tags.map(normalize);
    const uses = (tag: Match) => names.includes(tag.id);
    const accepted = /\b(or|ou)\b/.test(query)
      ? !wanted.length || wanted.some(uses)
      : wanted.every(uses);
    return accepted && !excluded.some(uses);
  });
}

const reference =
  /\b(deles|delas|desses|dessas|esse|essa|este|dele|dela|desse|dessa|nele|nesses|those|these|that one|them|this one|it|its|detalhes|diga mais|fale mais|conte mais|details|tell me more|more info)\b/;
const skillReference =
  /\b(essa tecnologia|esta tecnologia|essa skill|this technology|that technology|this skill|it|those|them)\b/;

function intentsFor(query: string, matches: Match[], context: Context, followUp: boolean) {
  const positive = matches.filter((m) => !m.negative);
  const has = (kind: Match["kind"]) => positive.some((m) => m.kind === kind);
  const intents = new Set(positive.filter((m) => m.kind === "rule").map((m) => m.id));
  const related =
    /\b(usam|usando|feitos? com|usa essa|use|uses|using|built with|built in|made with)\b/.test(
      query,
    ) && !/\byou (use|using)\b/.test(query);
  if (context.topic === "skills" && related && skillReference.test(query)) {
    intents.delete("skills");
    intents.add("projects");
  }
  if (has("services")) intents.add("services");
  if (has("contacts") && !intents.has("socials") && !intents.has("contacts")) {
    const network = positive.some(
      (m) => m.kind === "contacts" && /^(x|instagram|github|youtube|tiktok)$/.test(m.id),
    );
    intents.add(network ? "socials" : "contacts");
  }
  if (has("projects") && !intents.has("about") && !intents.has("skills")) intents.add("projects");
  if (has("status") && !intents.has("services")) {
    intents.add(context.topic === "services" && followUp ? "services" : "projects");
  }
  if (has("skills") || has("tag") || (related && matches.some((m) => m.kind === "tag"))) {
    if (!intents.has("skills") && !intents.has("projects")) {
      const byProject = !has("skills") || related || (context.topic === "projects" && followUp);
      intents.add(byProject ? "projects" : "skills");
    }
  }
  if (intents.has("brief")) return ["brief"];
  if (intents.has("skills")) intents.delete("development");
  if (intents.has("privacy") && /\b(uma ia|a bot)\b/.test(query)) intents.delete("apple");
  if (intents.has("apple") || intents.has("personal")) intents.delete("about");
  // Prefer a concrete topic over broad words like "experience" and "available".
  if (has("services") || has("projects")) intents.delete("availability");
  if (intents.has("availability") || intents.has("current")) {
    if (!has("projects") && !has("status")) intents.delete("projects");
  }
  if (
    intents.size > 1 &&
    positive.some((m) => m.id === "career" && /^(experiencia|experience)$/.test(m.term))
  ) {
    intents.delete("career");
  }
  if (intents.has("current") && /still|ainda/.test(query)) intents.delete("apple");
  // A generic portfolio mention should not append the entire catalog to the news.
  if (intents.has("updates") && !has("projects") && !has("status") && !has("tag")) {
    intents.delete("projects");
  }
  if (
    !intents.size &&
    context.topic &&
    followUp &&
    !matches.some((m) => m.negative && m.kind === "rule")
  )
    intents.add(context.topic);
  if (
    !intents.size &&
    context.projectId &&
    /\b(detalhes|detalhe|conte|resumo|status|prazo|link|details|about|summary|more)\b/.test(query)
  )
    intents.add("projects");
  const substantive = [...intents].filter((id) => !["hello", "thanks", "help"].includes(id));
  if (substantive.length > 1) return substantive.filter((id) => id !== "clarify");
  return substantive.length ? substantive : [...intents];
}

function selection(
  topic: Catalog,
  data: Portfolio,
  context: Context,
  hits: Match[],
  query: string,
) {
  const kind = topic === "socials" ? "contacts" : topic;
  const named = hits.filter((m) => m.kind === kind);
  const status = hits.filter((m) => m.kind === "status");
  const same = topic === context.topic;
  const shown = context.shown ?? [];
  const index = ordinal(query, shown.length);
  const refer = reference.test(query);
  let rows = entries(data, topic).filter((row) => matchesEntry(named, row.id));
  if (named.length > 1 && !/\b(e|ou|and|or)\b/.test(query)) {
    const terms = unique(named.filter((m) => !m.negative).map((m) => m.term));
    const closer = rows.filter((row) =>
      terms.every((term) => named.some((m) => m.term === term && m.id === row.id)),
    );
    if (closer.length) rows = closer;
  }
  if (same && !named.length && index !== undefined)
    rows = rows.filter((row) => row.id === shown[index]);
  else if (same && !named.length && refer) rows = rows.filter((row) => shown.includes(row.id));
  if (topic === "projects" || topic === "services")
    rows = rows.filter((row) => matchesEntry(status, row.status ?? ""));
  if (topic === "projects") {
    if (context.projectId && !named.length)
      rows = rows.filter((row) => row.id === context.projectId);
    if (
      context.topic === "skills" &&
      skillReference.test(query) &&
      !hits.some((m) => m.kind === "tag" || m.kind === "skills")
    ) {
      const tags = data.skills
        .filter((s) => shown.includes(s.id))
        .map((s) => normalize(s.title.en));
      rows = rows.filter((row) => row.tags.some((tag) => tags.includes(normalize(tag))));
    } else {
      if (
        same &&
        !named.length &&
        !status.length &&
        /\b(quais usam|which (ones )?use)\b/.test(query)
      ) {
        rows = rows.filter((row) => shown.includes(row.id));
      }
      rows = filterProjects(rows, hits, query, data);
    }
    if (/\b(com|with) (um |a )?(links?|urls?)\b/.test(query)) rows = rows.filter((row) => row.url);
    if (/\b(sem|without) (um |a )?(links?|urls?)\b/.test(query))
      rows = rows.filter((row) => !row.url);
    if (
      /^(me mostre um projeto|show me a project|surpreenda me|surprise me)$/.test(query) &&
      rows.length
    ) {
      const previous = rows.findIndex((row) => row.id === context.shown?.[0]);
      rows = [rows[(previous + 1) % rows.length]];
    }
  }
  if (topic === "skills") {
    const specific = hits.filter((m) => m.kind === "projects" && !m.negative).map((m) => m.id);
    const linked = specific.length
      ? specific
      : context.projectId
        ? [context.projectId]
        : context.topic === "projects" && (refer || shown.length === 1)
          ? shown
          : [];
    if (linked.length) {
      const tags = data.projects
        .filter((p) => linked.includes(p.id))
        .flatMap((p) => p.tags.map(normalize));
      rows = rows.filter(
        (row) => tags.includes(normalize(row.title.en)) || tags.includes(normalize(row.title.pt)),
      );
    }
  }
  return rows;
}

export function answer(
  input: string,
  locale: Locale,
  data: Portfolio,
  context: Context,
  detail: "auto" | "brief" | "full" = "auto",
): Response {
  const command = commands.get(input.trim().split(/\s+/)[0]?.toLowerCase());
  const raw = command ? input.trim().replace(/^\S+/, "") : input;
  const query = normalize(raw);
  const hits = parse(raw, data);
  const language =
    context.briefing && !command
      ? (context.locale ?? locale)
      : detectLanguage(query, context.locale ?? locale, hits);
  const pt = language === "pt";
  const followUp =
    reference.test(query) ||
    /^(e |and |more$|mais$)/.test(query) ||
    ordinal(query, context.shown?.length ?? 0) !== undefined;
  const intents = command
    ? [command]
    : context.briefing
      ? ["brief"]
      : intentsFor(query, hits, context, followUp);
  if (
    !intents.length &&
    /^(danilo|danilo moreira)$/.test(query) &&
    data.rules.some((r) => r.id === "about")
  )
    intents.push("about");
  if (
    !intents.length &&
    data.rules.some((r) => r.id === "clarify") &&
    /\b(danilo|danilos|levelup)\b/.test(query) &&
    !hits.some((m) => m.negative)
  )
    intents.push("clarify");
  if (!intents.length) intents.push("fallback");
  const intent = intents[0];
  const variation = context.lastRule === intent ? (context.variation ?? 0) + 1 : 0;
  const result: Response = {
    locale: language,
    intent,
    intents,
    matched: unique(hits.map((m) => m.term)),
    text: "",
    items: [],
    suggestions: [],
    context: {
      locale: language,
      lastRule: intent,
      variation,
      topic: context.topic,
      shown: context.shown,
    },
  };
  const paragraphs: string[] = [];
  for (const id of intents) {
    const rule = data.rules.find((r) => r.id === id);
    const replies = rule?.replies[language] ?? [];
    const intro = replies[variation % replies.length] ?? "";
    if (id === "brief")
      return briefing(input, data, command ? {} : context, { ...result, text: intro });
    result.suggestions.push(...(rule?.suggestions[language] ?? []));
    if (isCatalog(id)) {
      const rows = selection(
        id,
        data,
        command ? { projectId: context.projectId } : context,
        hits,
        query,
      );
      if (!rows.length) {
        paragraphs.push(
          pt ? "Não encontrei resultados com esse filtro." : "I found no results for that filter.",
        );
        continue;
      }
      if (id === intent) {
        result.context.topic = id;
        result.context.shown = rows.map((r) => r.id);
      }
      result.items.push(...rows.filter((row) => !result.items.includes(row)));
      const ambiguous =
        rows.length > 1 &&
        ((hits.some((m) => m.kind === id && !m.negative) &&
          unique(hits.filter((m) => m.kind === id && !m.negative).map((m) => m.term)).length ===
            1) ||
          (!hits.length && reference.test(query)));
      if (ambiguous) {
        paragraphs.push(
          pt
            ? "Encontrei mais de uma opção. Qual delas você quer conhecer?"
            : "I found more than one match. Which would you like to explore?",
        );
        result.suggestions.unshift(...rows.map((row) => row.title[language]));
      } else {
        const missingChannel =
          id === "contacts" &&
          /\b(e ?mail|whatsapp|telefone|phone number)\b/.test(query) &&
          !hits.some((m) => m.kind === "contacts" && !m.negative);
        if (missingChannel)
          paragraphs.push(
            pt
              ? "Esse canal não está listado. Você pode usar uma das opções abaixo."
              : "That channel isn’t listed. You can use one of the options below.",
          );
        else if (
          id === "contacts" &&
          /linkedin/i.test(intro) &&
          !rows.some((row) => row.id === "linkedin")
        ) {
          paragraphs.push(
            pt
              ? "Estes são os canais de contato disponíveis."
              : "Here are the available contact channels.",
          );
        } else paragraphs.push(intro);
        if (detail === "full" || (detail === "auto" && rows.length === 1)) {
          for (const row of rows)
            paragraphs.push(`${row.title[language]} — ${row.description[language]}`);
        }
      }
    } else {
      paragraphs.push(intro);
      if (id === "about") paragraphs.push(data.bio[language]);
    }
  }
  result.text = paragraphs.filter(Boolean).join("\n\n") || data.intro[language];
  if (!result.suggestions.length) {
    result.suggestions = data.shortcuts
      .filter((e) => !intents.includes(e.id))
      .slice(0, 3)
      .map((e) => e.title[language]);
  }
  result.suggestions = unique(result.suggestions);
  return result;
}
