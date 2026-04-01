import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import Community from "../pages/Community";

// mock navbar
vi.mock("../components/Navbar", () => ({
  __esModule: true,
  default: () => <div data-testid="navbar">Navbar</div>
}));

// mock env base URL
vi.stubGlobal("import", { meta: { env: { VITE_BASE_URL: "http://test" } } });

const mockFetch = (responses: any[]) => {
  global.fetch = vi.fn().mockImplementation(() => {
    const next = responses.shift();
    return Promise.resolve({
      ok: next?.ok ?? true,
      json: () => Promise.resolve(next?.json ?? [])
    });
  });
};

describe("Community Page Integration Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // mock localStorage
    Storage.prototype.getItem = vi.fn((key) => {
      if (key === "userId") return "99";
      if (key === "token") return "test-jwt-token";
      return null;
    });
  });

  test("loads categories and requests and renders them", async () => {
    const mockCategories = [{ id: 1, name: "Cleaning" }];
    const mockRequests = [{ id: 20, title: "Need Help Cleaning", description: "desc", categoryName: "Cleaning", requesterName: "John", location: "Rotterdam", help: 0, creditPoint: 10 }];

    mockFetch([
      { ok: true, json: mockCategories },
      { ok: true, json: mockRequests }
    ]);

    render(<Community />);

    expect(await screen.findByText("Need Help Cleaning")).toBeInTheDocument();
  });

  test("filters requests by category", async () => {
    const mockCategories = [{ id: 1, name: "Cleaning" }, { id: 2, name: "Gardening" }];
    const mockRequestsCleaning = [{ id: 20, title: "Clean Room", description: "desc", categoryName: "Cleaning", requesterName: "A", location: "x", help: 0, creditPoint: 3 }];

    mockFetch([
      { ok: true, json: mockCategories },
      { ok: true, json: mockRequestsCleaning },
      { ok: true, json: mockRequestsCleaning }
    ]);

    render(<Community />);

    const categorySelect = await screen.findByLabelText("Filter by Category:");
    await userEvent.selectOptions(categorySelect, "Cleaning");

    expect(await screen.findByText("Clean Room")).toBeInTheDocument();
  });

  test("shows credit error when min > max", async () => {
    mockFetch([
      { ok: true, json: [] },
      { ok: true, json: [] }
    ]);

    render(<Community />);

    const minInput = screen.getByPlaceholderText("Min");
    const maxInput = screen.getByPlaceholderText("Max");

    await userEvent.type(minInput, "10");
    await userEvent.type(maxInput, "5");

    expect(await screen.findByText("Min credit must not be greater than max credit.")).toBeInTheDocument();
  });

  test("opens details modal when clicking Details button", async () => {
    mockFetch([
      { ok: true, json: [] },
      { ok: true, json: [{ id: 20, title: "Help Move Furniture", description: "desc", categoryName: "General", requesterName: "Jane", location: "Delft", help: 0, creditPoint: 8 }] }
    ]);

    render(<Community />);

    const detailsButton = await screen.findByText("Details");
    await userEvent.click(detailsButton);

    const modal = await screen.findByTestId("details-modal");
    expect(within(modal).getByText("Help Move Furniture")).toBeInTheDocument();
    expect(
      await screen.findByText((_, element) =>
        element?.textContent === "Requester: Jane"
      )
    ).toBeInTheDocument();
  });

  test("shows confirmation modal when clicking Offer Help", async () => {
    mockFetch([
      { ok: true, json: [] },
      { ok: true, json: [{ id: 99, title: "Need Driver", description: "desc", categoryName: "Transport", requesterName: "Bob", location: "Amsterdam", help: 0, creditPoint: 5 }] }
    ]);

    render(<Community />);

    await userEvent.click(await screen.findByText("Details"));
    const offerHelpButton = await screen.findByText("Offer Help");
    await userEvent.click(offerHelpButton);

    expect(await screen.findByText("Are you sure?")).toBeInTheDocument();
  });

  test("calls offer help API when confirming", async () => {
    mockFetch([
      { ok: true, json: [] },
      { ok: true, json: [{ id: 99, title: "Need Driver", description: "desc", categoryName: "Transport", requesterName: "Bob", location: "Amsterdam", help: 0, creditPoint: 5 }] },
      { ok: true, json: { message: "Help offered successfully" } }
    ]);

    render(<Community />);

    await userEvent.click(await screen.findByText("Details"));
    await userEvent.click(await screen.findByText("Offer Help"));
    await userEvent.click(await screen.findByText("Yes, I'm sure"));

    expect(await screen.findByText("Help offered successfully")).toBeInTheDocument();
  });
});
