import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { getHorizon } from "@/components/workspace/Horizon";
import { initialPortfolio } from "@/data/portfolio";
import { HomePage } from "./HomePage";

describe("Home shortcuts", () => {
  it("shows relevant questions before sending one", async () => {
    const user = userEvent.setup();
    const send = vi.fn();
    const toggleTheme = vi.fn();
    render(
      <HomePage
        data={initialPortfolio}
        locale="en"
        preview={false}
        send={send}
        onResume={vi.fn()}
        latest=""
        horizon={getHorizon(new Date(2026, 11, 18, 12))}
        isLight
        onToggleTheme={toggleTheme}
        detail="auto"
        setDetail={vi.fn()}
        project=""
        setProject={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    );
    const themeButton = screen.getByRole("button", { name: "Dark theme", pressed: false });
    expect(themeButton).toHaveTextContent(/^$/);
    await user.click(themeButton);
    expect(toggleTheme).toHaveBeenCalledWith(themeButton);
    await user.click(screen.getByRole("button", { name: /^Projects$/ }));
    const projects = screen.getByRole("region", { name: "Projects" });
    expect(within(projects).getByRole("button", { name: /Explore shipped work/ })).toBeVisible();
    expect(
      within(projects).queryByRole("button", { name: /Talk to Danilo/ }),
    ).not.toBeInTheDocument();
    expect(send).not.toHaveBeenCalled();
    await user.click(within(projects).getByRole("button", { name: /Explore shipped work/ }));
    expect(send).toHaveBeenCalledWith("Which projects have already shipped?");
    expect(projects).not.toBeInTheDocument();
  });
});
