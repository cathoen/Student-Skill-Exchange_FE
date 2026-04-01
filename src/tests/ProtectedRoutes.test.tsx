import { render, screen } from "@testing-library/react";
import ProtectedRoute from "../components/ProtectedRoute";
import { MemoryRouter } from "react-router-dom";

describe("ProtectedRoute", () => {
  afterEach(() => {
    localStorage.clear();
  });

  test("redirects to /login if no token is present", () => {
    // pastikan tidak ada token
    localStorage.removeItem("token");

    render(
      <MemoryRouter initialEntries={["/protected"]}>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
  });

  test("renders children if token is present", () => {
    localStorage.setItem("token", "mock-token");

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText("Protected Content")).toBeInTheDocument();
  });
});
