import { describe, expect, test, beforeEach, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import Login from "./Login";

describe("Login page", () => {
  beforeEach(() => {
    localStorage.clear();

    global.fetch = vi.fn();
  });

  test("renders login form", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /login/i })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/email address/i)
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/password/i)
    ).toBeInTheDocument();
  });

  test("allows user to type email and password", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const emailInput = screen.getByPlaceholderText(/email address/i);

    const passwordInput =
      screen.getByPlaceholderText(/password/i);

    fireEvent.change(emailInput, {
      target: { value: "admin@gmail.com" },
    });

    fireEvent.change(passwordInput, {
      target: { value: "Password123" },
    });

    expect(emailInput.value).toBe("admin@gmail.com");

    expect(passwordInput.value).toBe("Password123");
  });

  test("stores token and user after successful login", async () => {
    global.fetch.mockResolvedValueOnce({
      json: async () => ({
        token: "fake-jwt-token",
        user: {
          id: 1,
          name: "System Admin",
          email: "admin@gmail.com",
          role: "admin",
        },
      }),
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(
      screen.getByPlaceholderText(/email address/i),
      {
        target: { value: "admin@gmail.com" },
      }
    );

    fireEvent.change(
      screen.getByPlaceholderText(/password/i),
      {
        target: { value: "Password123" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", { name: /login/i })
    );

    await waitFor(() => {
      expect(localStorage.getItem("token")).toBe(
        "fake-jwt-token"
      );
    });

    expect(
      JSON.parse(localStorage.getItem("user"))
    ).toEqual({
      id: 1,
      name: "System Admin",
      email: "admin@gmail.com",
      role: "admin",
    });
  });

  test("shows error message when login fails", async () => {
    global.fetch.mockResolvedValueOnce({
      json: async () => ({
        error: "Invalid email or password",
      }),
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(
      screen.getByPlaceholderText(/email address/i),
      {
        target: { value: "wrong@gmail.com" },
      }
    );

    fireEvent.change(
      screen.getByPlaceholderText(/password/i),
      {
        target: { value: "wrongpass" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", { name: /login/i })
    );

    expect(
      await screen.findByText("Invalid email or password")
    ).toBeInTheDocument();
  });
});