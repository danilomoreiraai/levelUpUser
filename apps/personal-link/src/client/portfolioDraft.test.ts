import { describe, expect, it } from "vitest";
import { initialPortfolio } from "../shared/seed";
import { draftIssue, newEntry, newRule, normalizePortfolio } from "./portfolioDraft";

describe("portfolio drafts", () => {
  it("uses a stable new ID and avoids publishing a new project as delivered by default", () => {
    const entry = newEntry("projects");
    expect(entry.status).toBe("planned");
    expect(newEntry("projects").id).not.toBe(entry.id);
    expect(newEntry("services").status).toBe("planned");
    expect(newEntry("skills").status).toBeUndefined();
    expect(newEntry("guides").icon).toBe("help");
    expect(newEntry("shortcuts").icon).toBe("help");
    expect(normalizePortfolio({ ...initialPortfolio, projects: [entry] }).projects[0].id).toBe(
      entry.id,
    );
  });

  it("cleans tag and phrase separators without changing what is being typed", () => {
    const draft = structuredClone(initialPortfolio);
    draft.projects[0].tags = [" React ", "  ", "Vite"];
    draft.rules[0].phrases.en = [" Is this a project? ", ""];
    draft.rules[0].replies.pt = [" ", "Sim! "];
    draft.rules[0].suggestions.pt = [" ", " Quais?"];
    const clean = normalizePortfolio(draft);
    expect(clean.projects[0].tags).toEqual(["React", "Vite"]);
    expect(clean.rules[0].phrases.en).toEqual(["Is this a project?"]);
    expect(clean.rules[0].replies.pt).toEqual(["Sim!"]);
    expect(clean.rules[0].suggestions.pt).toEqual(["Quais?"]);
    expect(draft.projects[0].tags).toHaveLength(3);
    expect(draftIssue(clean)).toBeNull();
  });

  it("locates invalid bilingual content in the correct section", () => {
    const draft = structuredClone(initialPortfolio);
    draft.greeting.en = " ";
    expect(draftIssue(draft)?.section).toBe("identity");
    draft.greeting.en = "Hi";
    draft.services[1].description.pt = "";
    expect(draftIssue(draft)).toMatchObject({ section: "services", index: 1 });
  });

  it("accepts empty phrases only for the fallback and rejects repeated or blank rule IDs", () => {
    const rule = newRule();
    const draft = { ...initialPortfolio, rules: [rule] };
    expect(draftIssue(draft)?.message).toContain("identificador");
    rule.id = "custom";
    rule.replies = { pt: ["Olá"], en: ["Hi"] };
    expect(draftIssue(draft)?.section).toBe("rules");
    rule.id = "fallback";
    expect(draftIssue(draft)).toBeNull();
    draft.rules.push({ ...rule });
    expect(draftIssue(draft)).toMatchObject({ section: "rules", index: 1 });
    draft.rules.pop();
    rule.replies.pt = [];
    expect(draftIssue(draft)?.section).toBe("rules");
  });

  it("does not pass unsafe addresses, broken contacts or embedded HTML to the preview", () => {
    const draft = structuredClone(initialPortfolio);
    draft.portrait = "data:text/html;base64,YQ==";
    expect(draftIssue(draft)?.section).toBe("identity");
    draft.portrait = "/portrait.webp";
    draft.contacts[0].url = "";
    expect(draftIssue(draft)?.section).toBe("contacts");
    draft.contacts[0].url = "mailto:inquiries@example.org";
    draft.projects[0].image = "mailto:inquiries@example.org";
    expect(draftIssue(draft)?.section).toBe("projects");
    draft.projects[0].image = "https://example.org/photo.webp";
    draft.contacts[0].url = "javascript:alert(1)";
    expect(draftIssue(draft)?.section).toBe("contacts");
    draft.contacts[0].url = "tel:+3531234";
    expect(draftIssue(draft)).toBeNull();
  });
});
