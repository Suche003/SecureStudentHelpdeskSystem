import { describe, test, expect, beforeEach, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";

import Announcements from "./Announcements";

describe("Announcements page", () => {
  beforeEach(() => {
    localStorage.clear();

    window.alert = vi.fn();
    window.confirm = vi.fn(() => true);

    global.fetch = vi.fn();
  });

  test("renders student announcement view", async () => {
    localStorage.setItem("token", "fake-token");
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: 1,
        name: "Student User",
        role: "student",
      })
    );

    global.fetch.mockResolvedValueOnce({
      json: async () => [
        [
          1,
          "Exam Notice",
          "Mid semester exam timetable released.",
          "Published",
          1,
          "2026-05-14T10:00:00Z",
          null,
        ],
      ],
    });

    render(<Announcements />);

    expect(
      await screen.findByText("Exam Notice")
    ).toBeInTheDocument();

    expect(
      screen.getByText(/mid semester exam timetable/i)
    ).toBeInTheDocument();
  });

  test("renders staff announcement table", async () => {
    localStorage.setItem("token", "fake-token");
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: 1,
        name: "Staff User",
        role: "support_staff",
      })
    );

    global.fetch.mockResolvedValueOnce({
      json: async () => [
        [
          1,
          "Registration Notice",
          "Semester registration is open.",
          "Published",
          1,
          "2026-05-14T10:00:00Z",
          null,
        ],
      ],
    });

    render(<Announcements />);

    expect(
      await screen.findByText("All Announcements")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Registration Notice")
    ).toBeInTheDocument();
  });

  test("opens create announcement modal", async () => {
    localStorage.setItem("token", "fake-token");
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: 1,
        name: "System Admin",
        role: "admin",
      })
    );

    global.fetch.mockResolvedValueOnce({
      json: async () => [],
    });

    render(<Announcements />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /create announcement/i,
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: /create announcement/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/announcement title/i)
    ).toBeInTheDocument();
  });

  test("submits announcement form", async () => {
    localStorage.setItem("token", "fake-token");
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: 1,
        name: "System Admin",
        role: "admin",
      })
    );

    global.fetch
      .mockResolvedValueOnce({
        json: async () => [],
      })
      .mockResolvedValueOnce({
        json: async () => ({
          message: "Announcement published successfully",
        }),
      })
      .mockResolvedValueOnce({
        json: async () => [],
      });

    render(<Announcements />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /create announcement/i,
      })
    );

    fireEvent.change(
      screen.getByPlaceholderText(/announcement title/i),
      {
        target: { value: "New Notice" },
      }
    );

    fireEvent.change(
      screen.getByPlaceholderText(/announcement content/i),
      {
        target: { value: "This is a new announcement." },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /publish announcement/i,
      })
    );

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/announcements",
        expect.objectContaining({
          method: "POST",
        })
      );
    });
  });
});