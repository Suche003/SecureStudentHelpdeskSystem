import { describe, test, expect, beforeEach, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";

import Users from "./Users";

describe("Users page", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "fake-token");

    window.alert = vi.fn();
    window.confirm = vi.fn(() => true);

    global.fetch = vi.fn();
  });

  test("renders users table with fetched users", async () => {
    global.fetch.mockResolvedValueOnce({
      json: async () => [
        [1, "System Admin", "admin@gmail.com", "admin"],
        [2, "Student User", "IT2024@student.uni.au", "student"],
      ],
    });

    render(<Users />);

    expect(
      await screen.findByText("System Admin")
    ).toBeInTheDocument();

    expect(
      screen.getByText("IT2024@student.uni.au")
    ).toBeInTheDocument();
  });

  test("opens create user modal", async () => {
    global.fetch.mockResolvedValueOnce({
      json: async () => [],
    });

    render(<Users />);

    fireEvent.click(
      screen.getByRole("button", { name: /create user/i })
    );

    expect(
      await screen.findByRole("heading", { name: /create user/i })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/full name/i)
    ).toBeInTheDocument();
  });

  test("shows validation error for invalid user id", async () => {
    global.fetch.mockResolvedValueOnce({
      json: async () => [],
    });

    render(<Users />);

    fireEvent.click(
      screen.getByRole("button", { name: /create user/i })
    );

    fireEvent.change(screen.getByPlaceholderText(/full name/i), {
      target: { value: "Test Student" },
    });

    fireEvent.change(screen.getByPlaceholderText(/student id/i), {
      target: { value: "IT" },
    });

    expect(
      await screen.findByText(
        /id must have 2 letters followed by 4 numbers/i
      )
    ).toBeInTheDocument();
  });

  test("deletes a user after confirmation", async () => {
    global.fetch
      .mockResolvedValueOnce({
        json: async () => [
          [2, "Student User", "IT2024@student.uni.au", "student"],
        ],
      })
      .mockResolvedValueOnce({
        json: async () => ({
          message: "User deleted successfully",
        }),
      })
      .mockResolvedValueOnce({
        json: async () => [],
      });

    render(<Users />);

    expect(
      await screen.findByText("Student User")
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /delete/i })
    );

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/users/2",
        expect.objectContaining({
          method: "DELETE",
        })
      );
    });
  });
});