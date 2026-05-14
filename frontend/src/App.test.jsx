import { describe, expect, test, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

describe("App routing", () => {
  beforeEach(() => {
    localStorage.clear();

    window.alert = vi.fn();
  });

  test("renders UniAssist home page", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "UniAssist" })
    ).toBeInTheDocument();
  });

  test("redirects unauthenticated users to login for dashboard", () => {
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <App />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /login/i })
    ).toBeInTheDocument();
  });

  test("allows admin to access users route", () => {
    localStorage.setItem("token", "fake-token");

    localStorage.setItem(
      "user",
      JSON.stringify({
        id: 1,
        name: "System Admin",
        email: "admin@gmail.com",
        role: "admin",
      })
    );

    render(
      <MemoryRouter initialEntries={["/users"]}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/users management/i)).toBeInTheDocument();
  });
});