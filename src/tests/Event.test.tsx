import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Event from "../pages/Event";
import { vi, describe, beforeEach, test } from "vitest";
import { MemoryRouter } from "react-router-dom";

// Mock fetch
global.fetch = vi.fn();

// Mock localStorage
Storage.prototype.getItem = vi.fn(() => "TEST_TOKEN");

// Mock Navbar
vi.mock("../components/Navbar", () => ({
  default: () => <nav data-testid="navbar" />,
}));

describe("Event Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    (fetch as any).mockImplementation((url: string, _options: any) => {
      if (url.includes("/offer-help")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ message: "Joined successfully" }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    // Mock window.location.reload
    vi.stubGlobal("location", { reload: vi.fn() } as any);
  });

  const setup = () =>
    render(
      <MemoryRouter>
        <Event />
      </MemoryRouter>
    );

  test("renders Navbar and event card", async () => {
    setup();
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
    expect(screen.getByText("Event Name")).toBeInTheDocument();
    expect(screen.getByText("Date: 21/05/2025")).toBeInTheDocument();
  });

  test("opens confirm modal when Join button is clicked", async () => {
    setup();
    const joinBtn = screen.getByText("Join");
    await userEvent.click(joinBtn);

    expect(screen.getByText("Are you sure?")).toBeInTheDocument();
    expect(screen.getByText("Do you really want to join this event?")).toBeInTheDocument();
  });

  test("calls handleJoin and shows success modal", async () => {
    setup();
    const joinBtn = screen.getByText("Join");
    await userEvent.click(joinBtn);

    const confirmBtn = screen.getByText("Yes, I'm sure");

    await act(async () => {
      await userEvent.click(confirmBtn);
    });

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/requests/1/offer-help"),
      expect.objectContaining({
        method: "PUT",
        headers: expect.objectContaining({
          Authorization: "Bearer TEST_TOKEN",
          "Content-Type": "application/json",
        }),
      })
    );

    expect(await screen.findByText("Success")).toBeInTheDocument();
    expect(screen.getByText("Event joined successfully")).toBeInTheDocument();

    const okBtn = screen.getByText("OK");
    await userEvent.click(okBtn);

    expect(window.location.reload).toHaveBeenCalled();
  });

  test("closes confirm modal when Cancel is clicked", async () => {
    setup();
    const joinBtn = screen.getByText("Join");
    await userEvent.click(joinBtn);

    const cancelBtn = screen.getByText("Cancel");
    await userEvent.click(cancelBtn);

    expect(screen.queryByText("Are you sure?")).not.toBeInTheDocument();
  });
});
