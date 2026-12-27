import { expect, it } from "vitest";
import { initialPortfolio } from "@/data/portfolio";

it("keeps internal delivery and paused ideas out of ongoing work", () => {
  const { projects } = initialPortfolio;
  const skip = projects.find((p) => p.id === "skip");
  expect(skip?.status).toBe("live");
  expect(skip?.url).toBeUndefined();
  for (const locale of ["pt", "en"] as const) expect(skip?.description[locale]).toContain("Apple");
  expect(projects.filter((p) => p.status === "active").map((p) => p.id)).toEqual([
    "astro",
    "tenet",
  ]);
  expect(projects.find((p) => p.id === "treino")?.status).toBe("planned");
});
