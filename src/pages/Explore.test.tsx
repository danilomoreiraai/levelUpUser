import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { initialPortfolio } from "@/data/portfolio";
import { Explore } from "./Explore";

describe("Explore resources", () => {
  it("keeps the filtered index and waits for an explicit chat action", async () => {
    const user = userEvent.setup();
    const send = vi.fn();
    render(<Explore data={initialPortfolio} locale="en" preview={false} send={send} />, {
      wrapper: MemoryRouter,
    });
    await user.click(screen.getByRole("button", { name: "Resources" }));
    const search = screen.getByRole("searchbox", { name: "Search prompts" });
    await user.type(search, "projects");
    const result = screen.getByRole("button", { name: /Projects\s*What projects/ });
    await user.click(result);
    const reader = screen.getByRole("region", { name: "Projects" });
    expect(within(reader).getByRole("heading")).toHaveFocus();
    expect(send).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(result).toHaveFocus();
    expect(search).toHaveValue("projects");
    await user.click(result);
    await user.click(
      within(screen.getByRole("region", { name: "Projects" })).getByRole("button", {
        name: "Open in chat",
      }),
    );
    expect(send).toHaveBeenCalledWith("What projects have you built?");
  });
});
