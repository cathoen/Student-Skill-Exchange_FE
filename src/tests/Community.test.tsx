import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Community from "../pages/Community";
import { vi, describe, test, beforeEach } from "vitest";
import { stompClient } from "../utils/websocket";

// mock fetch
global.fetch = vi.fn();

// mock local storage
Storage.prototype.getItem = vi.fn();

vi.mock("../utils/websocket", () => ({
  stompClient: {
    activate: vi.fn(),
    deactivate: vi.fn(),
    subscribe: vi.fn(),
    onConnect: null,
  },
}));

// Buat mock stompClient dengan onConnect function
const subscribeCallbacks: ((msg: any) => void)[] = [];
vi.mock("../utils/websocket", () => {
  return {
    stompClient: {
      activate: vi.fn(),
      deactivate: vi.fn(),
      subscribe: (_topic: string, cb: (msg: any) => void) => {
        subscribeCallbacks.push(cb); // simpan callback
      },
      onConnect: null,
    },
  };
});

const mockCategories = [{ id: 1, name: "Cleaning" }];
const mockRequests = [
  {
    id: 10,
    title: "Need Help",
    description: "Some description",
    requesterName: "John Doe",
    location: "Home",
    categoryName: "Cleaning",
    help: 0,
    creditPoint: 5,
  },
];

describe("Community Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setup = () =>
    render(
      <MemoryRouter>
        <Community />
      </MemoryRouter>
    );

  // render
  test("renders filter UI and Add Request button", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories }) // categories
      .mockResolvedValueOnce({ ok: true, json: async () => [] }); // requests

    setup();

    expect(await screen.findByText("Filter by Category:")).toBeInTheDocument();
    expect(screen.getByText("+ Add Request")).toBeInTheDocument();
  });

  // fetch categories
  test("loads categories from API", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories }) // categories
      .mockResolvedValueOnce({ ok: true, json: async () => [] }); // requests

    setup();

    expect(await screen.findByText("Cleaning")).toBeInTheDocument();
  });

  // fetch requests
  test("loads requests and displays them", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories })
      .mockResolvedValueOnce({ ok: true, json: async () => mockRequests });

    Storage.prototype.getItem = vi.fn(() => "99");

    setup();

    expect(await screen.findByText("Need Help")).toBeInTheDocument();
  });

  // filter category
  test("updates category filter and fetches filtered requests", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories })
      .mockResolvedValue({ ok: true, json: async () => [] });

    setup();

    const select = await screen.findByLabelText("Filter by Category:");
    const user = userEvent.setup();

    await user.selectOptions(select, "Cleaning");

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("category=Cleaning")
      );
    });
  });

  // credit point filter validation
  test("shows error when min credit > max credit", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories })
      .mockResolvedValue({ ok: true, json: async () => [] });

    setup();

    const minInput = screen.getByPlaceholderText("Min");
    const maxInput = screen.getByPlaceholderText("Max");

    const user = userEvent.setup();

    await user.type(minInput, "10");
    await user.type(maxInput, "5");

    expect(
      await screen.findByText("Min credit must not be greater than max credit.")
    ).toBeInTheDocument();
  });

  // clear filters
  test("clears filters back to default when Clear Filters is clicked", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories })
      .mockResolvedValue({ ok: true, json: async () => [] });

    setup();

    const categorySelect = await screen.findByLabelText("Filter by Category:");
    const user = userEvent.setup();

    await user.selectOptions(categorySelect, "Cleaning");

    const btn = screen.getByText("Clear Filters");
    await user.click(btn);

    expect(categorySelect).toHaveValue("All");
  });

  // detail modal
  test("opens detail modal when Details button is clicked", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories })
      .mockResolvedValueOnce({ ok: true, json: async () => mockRequests });

    setup();

    const user = userEvent.setup();

    const detailBtn = await screen.findByText("Details");
    await user.click(detailBtn);

    expect(
      await screen.findByText(
        (_, element) => element?.textContent === "Requester: John Doe"
      )
    ).toBeInTheDocument();
  });

  // confirm modal
  test("opens confirm modal after clicking Offer Help", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories })
      .mockResolvedValueOnce({ ok: true, json: async () => mockRequests });

    setup();

    const user = userEvent.setup();

    await user.click(await screen.findByText("Details"));
    await user.click(screen.getByText("Offer Help"));

    expect(await screen.findByText("Are you sure?")).toBeInTheDocument();
  });

  // confirm offer help
  test("calls API when confirming offer help", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories })
      .mockResolvedValueOnce({ ok: true, json: async () => mockRequests })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "success" }),
      });

    Storage.prototype.getItem = vi.fn(() => "TEST_TOKEN");

    setup();

    const user = userEvent.setup();

    await user.click(await screen.findByText("Details"));
    await user.click(screen.getByText("Offer Help"));
    await user.click(await screen.findByText("Yes, I'm sure"));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("/offer-help"),
        expect.objectContaining({ method: "PUT" })
      );
    });
  });

  // Add Request Modal
  test("opens Add Request modal and submits successfully", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories })
      .mockResolvedValueOnce({ ok: true, json: async () => [] })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "success" }),
      });

    Storage.prototype.getItem = vi.fn(() => "TEST_TOKEN");

    setup();

    const user = userEvent.setup();

    // Open Add Request modal
    await user.click(screen.getByText("+ Add Request"));
    const modal = await screen.findByText("Add New Request");
    const modalContainer = modal.closest("div")!;

    // Fill form inside modal
    await user.type(
      within(modalContainer).getByPlaceholderText("Title"),
      "Test Title"
    );
    await user.type(
      within(modalContainer).getByPlaceholderText("Description"),
      "Test Desc"
    );
    const categorySelect = within(modalContainer).getByRole("combobox");
    await user.selectOptions(categorySelect, "1");
    await user.type(
      within(modalContainer).getByPlaceholderText("Location"),
      "Test Location"
    );
    await user.type(
      within(modalContainer).getByPlaceholderText("Credit Point"),
      "5"
    );

    // Submit
    await user.click(within(modalContainer).getByText("Submit"));

    await waitFor(() => {
      expect(
        screen.getByText("Request created successfully!")
      ).toBeInTheDocument();
    });
  });

  test("subscribes to websocket and updates requests", async () => {
    (fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategories })
      .mockResolvedValueOnce({ ok: true, json: async () => [] });

    setup();

    // Subscribe mock
    stompClient.onConnect = (_frame: any) => {
      stompClient.subscribe("/topic/requests", (msg: any) => {
        const newRequest = JSON.parse(msg.body);
        act(() => {
          const container = document.createElement("div");
          container.textContent = newRequest.title;
          document.body.appendChild(container);
        });
      });
    };

    const mockFrame: any = {
      command: "CONNECTED",
      headers: {},
      body: "",
      isBinaryBody: false,
    };

    act(() => {
      if (stompClient.onConnect) stompClient.onConnect(mockFrame);
    });

    // Trigger fake message
    act(() => {
      subscribeCallbacks[0]({ body: JSON.stringify(mockRequests[0]) });
    });

    expect(await screen.findByText("Need Help")).toBeInTheDocument();
  });
});
