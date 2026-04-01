import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Request, { type HelpRequest } from "../pages/Request";
import { vi, describe, beforeEach, test } from "vitest";
import { MemoryRouter } from "react-router-dom";

// Mock fetch
global.fetch = vi.fn();

// Mock localStorage
Storage.prototype.getItem = vi.fn(() => "TEST_TOKEN");

// Mock Navbar (optional)
vi.mock("../components/Navbar", () => ({
  default: () => <nav data-testid="navbar" />,
}));

const mockUser = { fullName: "Alice", phoneNumber: "12345", creditPoints: 100 };

const mockRequests: HelpRequest[] = [
  {
    id: "1",
    title: "Need help with React",
    description: "Help me with React Hooks",
    location: "Library",
    category: { id: "c1", name: "Programming" },
    creditPoint: 10,
    requesterId: mockUser,
    helperId: mockUser,
    help: 1,
  },
];

const mockHelps: HelpRequest[] = [
  {
    id: "2",
    title: "Assist with UI Design",
    description: "Help with Figma",
    location: "Online",
    category: { id: "c2", name: "Design" },
    creditPoint: 5,
    requesterId: mockUser,
    helperId: mockUser,
    help: 1,
  },
];

describe("Request Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (fetch as any).mockImplementation((url: string) => {
      if (url.endsWith("/my-requests")) {
        return Promise.resolve({ ok: true, json: async () => mockRequests });
      }
      if (url.endsWith("/my-helps")) {
        return Promise.resolve({ ok: true, json: async () => mockHelps });
      }
      if (url.endsWith("/user")) {
        return Promise.resolve({ ok: true, json: async () => mockUser });
      }
      if (url.includes("/done/")) {
        return Promise.resolve({ ok: true });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });
  });

  const setup = () =>
    render(
      <MemoryRouter>
        <Request />
      </MemoryRouter>
    );

  test("renders Navbar and tabs", async () => {
    setup();
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
    expect(await screen.findByText("Credit Points: 100")).toBeInTheDocument();

    // Tabs
    expect(screen.getByText("My Helps")).toBeInTheDocument();
    expect(screen.getByText("My Requests")).toBeInTheDocument();
  });

  test("displays requests in My Helps tab", async () => {
    setup();
    expect(await screen.findByText("Need help with React")).toBeInTheDocument();
    expect(screen.getByText("Library")).toBeInTheDocument();
    expect(screen.getByText("Alice")).toBeInTheDocument();
  });

  test("switches to My Requests tab and displays helps", async () => {
    setup();
    const tab = screen.getByText("My Requests");
    await userEvent.click(tab);

    expect(await screen.findByText("Assist with UI Design")).toBeInTheDocument();
    expect(screen.getByText("Online")).toBeInTheDocument();
  });

  test("opens HelpDetailsModal when View is clicked", async () => {
    setup();

    const viewBtn = await screen.findByRole("button", { name: "View" });
    await userEvent.click(viewBtn);

    expect(screen.getByText("Request Details")).toBeInTheDocument();
    expect(screen.getByText("Help me with React Hooks")).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByText("Close");
    await userEvent.click(closeBtn);
    expect(screen.queryByText("Request Details")).not.toBeInTheDocument();
  });

  test("opens ConfirmDoneModal and success modal when Done is clicked", async () => {
    setup();

    // Switch to My Requests tab to see Done button
    const tab = screen.getByText("My Requests");
    await userEvent.click(tab);

    const doneBtn = await screen.findByRole("button", { name: "Done" });
    await userEvent.click(doneBtn);

    expect(screen.getByText("Mark as Done?")).toBeInTheDocument();
    const yesBtn = screen.getByText("Yes");

    await act(async () => {
      await userEvent.click(yesBtn);
    });

    expect(await screen.findByText("Success")).toBeInTheDocument();
    expect(screen.getByText("Marked as done & credits granted!")).toBeInTheDocument();

    const okBtn = screen.getByText("OK");
    await userEvent.click(okBtn);
  });

  test("displays no requests message if empty", async () => {
    (fetch as any).mockImplementationOnce(() => Promise.resolve({ ok: true, json: async () => [] }));
    setup();

    expect(await screen.findByText("No Requests found.")).toBeInTheDocument();
  });
});
