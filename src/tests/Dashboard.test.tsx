import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Dashboard from "../pages/Dashboard";
import { vi, describe, test, beforeEach } from "vitest";
import { Client } from "@stomp/stompjs";
import { MemoryRouter } from "react-router-dom";

// Mock fetch
global.fetch = vi.fn();

// Mock localStorage
Storage.prototype.getItem = vi.fn(() => {
  return "header.eyJzdWIiOjk5fQ==.signature";
});


// Mock react-router-dom navigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock Heroicons
vi.mock("@heroicons/react/24/outline", () => ({
  BellIcon: () => <svg data-testid="bell-icon" />,
}));

// Mock SockJS and STOMP client
vi.mock("sockjs-client", () => ({
  default: vi.fn().mockImplementation(() => ({})),
}));

const subscribeCallbacks: ((msg: any) => void)[] = [];
let clientInstance: any;
vi.mock("@stomp/stompjs", () => ({
  Client: vi.fn().mockImplementation(() => {
    clientInstance = {
      activate: vi.fn(),
      deactivate: vi.fn(),
      subscribe: (_topic: string, cb: (msg: any) => void) => {
        subscribeCallbacks.push(cb);
      },
      onConnect: (_frame?: any) => {},
    };
    return clientInstance;
  }),
}));

const mockNotifications = [
  { id: 1, message: "New Request!", createdAt: new Date().toISOString() },
];

describe("Dashboard Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (fetch as any).mockResolvedValue({
      ok: true,
      json: async () => mockNotifications,
    });
  });

  const setup = () =>
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

  test("renders Navbar and all main sections", async () => {
    setup();

    expect(await screen.findByText("Student Skill Exchange Platform")).toBeInTheDocument();
    expect(screen.getByText("How To Gain Credit Points")).toBeInTheDocument();
    expect(screen.getByText("Popular Skills")).toBeInTheDocument();
    expect(screen.getByText("Latest Requests")).toBeInTheDocument();
    expect(screen.getByText("Ready to Exchange Skills?")).toBeInTheDocument();

    // Stats
    expect(screen.getByText("Active Students")).toBeInTheDocument();
    expect(screen.getByText("Skills Shared")).toBeInTheDocument();
    expect(screen.getByText("Requests Completed")).toBeInTheDocument();

    // Popular Skills
    expect(screen.getByText("Web Development")).toBeInTheDocument();
    expect(screen.getByText("UI/UX Design")).toBeInTheDocument();

    // Latest Requests
    expect(screen.getByText("Need help with React Hooks")).toBeInTheDocument();
  });

  test("toggles notifications panel when bell is clicked", async () => {
    setup();
    const user = userEvent.setup();

    const bellBtn = screen.getByLabelText("notifications");
    await user.click(bellBtn);

    expect(await screen.findByText("Notifications")).toBeInTheDocument();
    expect(screen.getByText("New Request!")).toBeInTheDocument();

    await user.click(bellBtn); // toggle off
    expect(screen.queryByText("Notifications")).not.toBeInTheDocument();
  });

  test("displays 'No notifications' if fetch returns empty", async () => {
    (fetch as any).mockResolvedValueOnce({ ok: true, json: async () => [] });
    setup();

    const user = userEvent.setup();
    const bellBtn = screen.getByLabelText("notifications");
    await user.click(bellBtn);

    expect(await screen.findByText("No notifications")).toBeInTheDocument();
  });

  test("navigates to /community when Get Started button is clicked", async () => {
    setup();
    const user = userEvent.setup();

    const getStartedBtn = screen.getByText("Get Started");
    await user.click(getStartedBtn);

    expect(mockNavigate).toHaveBeenCalledWith("/community");
  });

  test("receives notifications via WebSocket", async () => {
    setup();

    const mockFrame: any = { command: "CONNECTED", headers: {}, body: "", isBinaryBody: false };
    const clientInstance = (Client as unknown as any).mock.results[0].value;

    // set onConnect
    clientInstance.onConnect(mockFrame);
    // trigger fake WS message
    act(() => {
      subscribeCallbacks[0]({ body: JSON.stringify(mockNotifications[0]) });
    });

    const user = userEvent.setup();
    const bellBtn = screen.getByLabelText("notifications");
    await user.click(bellBtn);

    expect(await screen.findByText("New Request!")).toBeInTheDocument();
  });
});
