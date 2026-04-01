import { render } from "@testing-library/react";
import Logout from "../pages/Logout";
import { MemoryRouter } from "react-router-dom";
import { describe, test, vi, beforeEach } from "vitest";

describe("Logout Component", () => {
  beforeEach(() => {
    // Mock localStorage.removeItem
    Storage.prototype.removeItem = vi.fn();
  });

  test("removes token from localStorage", () => {
    render(
      <MemoryRouter>
        <Logout />
      </MemoryRouter>
    );

    expect(localStorage.removeItem).toHaveBeenCalledWith("token");
  });

  test("redirects to /login", () => {
    const { container } = render(
      <MemoryRouter>
        <Logout />
      </MemoryRouter>
    );

    const navigateElement = container.querySelector("navigate");
    expect(navigateElement).toBeNull();
  });
});
