import { render, screen } from "@testing-library/react";
import Profile from "../pages/Profile";
import { describe, test } from "vitest";

// Mock Navbar supaya tidak mengganggu test
vi.mock("../components/Navbar", () => ({
  default: () => <div data-testid="navbar" />,
}));

describe("Profile Component", () => {
  test("renders Navbar", () => {
    render(<Profile />);
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
  });

  test("renders profile heading", () => {
    render(<Profile />);
    expect(screen.getByText("Welcome to Profile")).toBeInTheDocument();
  });

  test("renders profile description", () => {
    render(<Profile />);
    expect(screen.getByText("This is the Profile page.")).toBeInTheDocument();
  });
});
