import { describe, expect, it } from "vitest";

import { initialPortfolio } from "@/data/portfolio";

describe("projects", () => {
  it("highlights Skip The Trip as the first active project", () => {
    const activeProjects = initialPortfolio.projects.filter(
      (project) => project.status === "active",
    );

    expect(activeProjects[0]).toMatchObject({
      title: { en: "Skip The Trip" },
      status: "active",
      url: "https://skipthetrip.info",
    });
  });
});
