import type { Entry, Locale, Portfolio } from "@/data/portfolio";
import type { answer } from "@/lib/conversation";

export type Turn = Omit<ReturnType<typeof answer>, "items"> & {
  question: string;
  id: string;
  results: { list: List; id: string }[];
};
type List = "projects" | "contacts" | "services" | "skills" | "guides";
export type Thread = { id: string; favorite: boolean; updated: number; turns: Turn[] };
export type Actions = {
  data: Portfolio;
  locale: Locale;
  send: (text: string) => void;
  preview: boolean;
};
const key = "levelupuser.threads.v1";
export function restoreThreads(preview: boolean): { threads: Thread[]; remember: boolean } {
  if (!preview)
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const threads = JSON.parse(raw);
        if (
          Array.isArray(threads) &&
          threads.every(
            (t) =>
              typeof t?.id === "string" &&
              Array.isArray(t.turns) &&
              t.turns.length &&
              t.turns.every(
                (turn: Turn) =>
                  typeof turn?.question === "string" &&
                  typeof turn.text === "string" &&
                  Array.isArray(turn.results) &&
                  Array.isArray(turn.suggestions),
              ),
          )
        )
          return { threads, remember: true };
      }
    } catch {
      /* Unavailable storage leaves conversations in memory. */
    }
  return { threads: [], remember: false };
}
export function saveThreads(threads: Thread[], remember: boolean) {
  try {
    if (remember) localStorage.setItem(key, JSON.stringify(threads));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
export function references(items: Entry[], data: Portfolio): Turn["results"] {
  const sources: List[] = ["projects", "services", "contacts", "skills", "guides"];
  return items.flatMap((item) => {
    const list =
      sources.find((name) => data[name].includes(item)) ??
      sources.find((name) =>
        data[name].some((row) => row.id === item.id && row.title.en === item.title.en),
      );
    return list ? [{ list, id: item.id }] : [];
  });
}
export function fold(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
}
