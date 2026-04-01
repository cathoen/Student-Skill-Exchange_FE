import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Signin from "../pages/Signup";
import { vi, describe, test, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("Signin Component (Sign Up Form)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  test("renders Sign Up heading and input fields", () => {
    render(
      <MemoryRouter>
        <Signin />
      </MemoryRouter>
    );

    expect(screen.getByText("Sign Up", { selector: "h1" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign Up/i })).toBeInTheDocument();
  });

  test("shows error if email and password are empty", async () => {
    render(
      <MemoryRouter>
        <Signin />
      </MemoryRouter>
    );

    const submitBtn = screen.getByRole("button", { name: /Sign Up/i });
    await userEvent.click(submitBtn);

    expect(await screen.findByText("Email and password are required")).toBeInTheDocument();
  });

  test("shows error for invalid email format", async () => {
    render(
      <MemoryRouter>
        <Signin />
      </MemoryRouter>
    );

    const emailInput = screen.getByPlaceholderText("Email");
    const passwordInput = screen.getByPlaceholderText("Password");
    const submitBtn = screen.getByRole("button", { name: /Sign Up/i });

    await userEvent.type(emailInput, "invalid-email");
    await userEvent.type(passwordInput, "password123");
    await userEvent.click(submitBtn);

    expect(await screen.findByText("Invalid email format")).toBeInTheDocument();
  });

  test("successful submit calls fetch and navigates to /dashboard", async () => {
    (global.fetch as any) = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: "fake-token" }),
    });

    render(
      <MemoryRouter>
        <Signin />
      </MemoryRouter>
    );

    const emailInput = screen.getByPlaceholderText("Email");
    const passwordInput = screen.getByPlaceholderText("Password");
    const submitBtn = screen.getByRole("button", { name: /Sign Up/i });

    await userEvent.type(emailInput, "user@test.com");
    await userEvent.type(passwordInput, "password123");
    await userEvent.click(submitBtn);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:8080/api/auth/login",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "user@test.com", password: "password123" }),
        })
      );

      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  test("shows error message if fetch fails", async () => {
    (global.fetch as any) = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: "Invalid credentials" }),
    });

    render(
      <MemoryRouter>
        <Signin />
      </MemoryRouter>
    );

    const emailInput = screen.getByPlaceholderText("Email");
    const passwordInput = screen.getByPlaceholderText("Password");
    const submitBtn = screen.getByRole("button", { name: /Sign Up/i });

    await userEvent.type(emailInput, "user@test.com");
    await userEvent.type(passwordInput, "wrongpass");
    await userEvent.click(submitBtn);

    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
  });
});
