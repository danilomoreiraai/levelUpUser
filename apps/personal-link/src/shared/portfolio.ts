export type Locale = "pt" | "en";
export type Localized = Record<Locale, string>;
export type Entry = {
  id: string;
  title: Localized;
  description: Localized;
  icon: string;
  image?: string;
  url?: string;
  tags: string[];
  status?: "live" | "active" | "planned";
};
export type Rule = {
  id: string;
  phrases: Record<Locale, string[]>;
  replies: Record<Locale, string[]>;
  suggestions: Record<Locale, string[]>;
};
export type Portfolio = {
  brand: string;
  owner: string;
  portrait: string;
  bio: Localized;
  greeting: Localized;
  intro: Localized;
  projects: Entry[];
  skills: Entry[];
  contacts: Entry[];
  services: Entry[];
  guides: Entry[];
  shortcuts: Entry[];
  rules: Rule[];
};
export type PortfolioEditor = {
  revision: number;
  draft: Portfolio;
  published: boolean;
  canRestore: boolean;
};
