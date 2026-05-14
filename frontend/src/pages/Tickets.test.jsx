import { describe, test, expect, beforeEach, vi } from "vitest";
import {
  render,
  screen,
  waitFor,
  fireEvent,
} from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import Tickets from "./Tickets";

describe("Tickets page", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "fake-token");

    window.alert = vi.fn();

    global.fetch = vi.fn();
  });

  test("renders tickets grouped by status", async () => {
    global.fetch
      .mockResolvedValueOnce({
        json: async () => [
          [
            1,
            "Login Issue",
            "Cannot login",
            "Technical",
            "High",
            "Open",
            "IT2024@student.uni.au",
          ],
          [
            2,
            "Payment Issue",
            "Payment pending",
            "Academic",
            "Medium",
            "In Progress",
            "IT2025@student.uni.au",
          ],
          [
            3,
            "Old Ticket",
            "Already solved",
            "Technical",
            "Low",
            "Resolved",
            "IT2026@student.uni.au",
          ],
        ],
      })
      .mockResolvedValueOnce({
        json: async () => [],
      });

    render(
      <MemoryRouter>
        <Tickets />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Login Issue")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Payment Issue")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Old Ticket")
    ).toBeInTheDocument();

    expect(screen.getByText("New Tickets")).toBeInTheDocument();
    expect(screen.getByText("In Progress Tickets")).toBeInTheDocument();
    expect(
      screen.getByText("Closed / Resolved Tickets")
    ).toBeInTheDocument();
  });

  test("shows response notification badges", async () => {
    global.fetch
      .mockResolvedValueOnce({
        json: async () => [
          [
            1,
            "Login Issue",
            "Cannot login",
            "Technical",
            "High",
            "Open",
            "IT2024@student.uni.au",
          ],
          [
            2,
            "Assignment Issue",
            "Upload error",
            "Academic",
            "Medium",
            "Open",
            "IT2025@student.uni.au",
          ],
        ],
      })
      .mockResolvedValueOnce({
        json: async () => [
          [
            10,
            1,
            "Student follow-up",
            9,
            "student",
            "2026-05-13T23:35:58Z",
          ],
          [
            11,
            2,
            "Staff replied",
            10,
            "support_staff",
            "2026-05-13T23:40:58Z",
          ],
        ],
      });

    render(
      <MemoryRouter>
        <Tickets />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Student Replied")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Waiting for Student")
    ).toBeInTheDocument();
  });

  test("deletes ticket successfully", async () => {
    global.fetch
      .mockResolvedValueOnce({
        json: async () => [
          [
            1,
            "Login Issue",
            "Cannot login",
            "Technical",
            "High",
            "Open",
            "IT2024@student.uni.au",
          ],
        ],
      })
      .mockResolvedValueOnce({
        json: async () => [],
      })
      .mockResolvedValueOnce({
        json: async () => ({
          message: "Ticket deleted successfully",
        }),
      })
      .mockResolvedValueOnce({
        json: async () => [],
      })
      .mockResolvedValueOnce({
        json: async () => [],
      });

    render(
      <MemoryRouter>
        <Tickets />
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Login Issue")
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /delete/i })
    );

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/tickets/1",
        expect.objectContaining({
          method: "DELETE",
        })
      );
    });
  });

  test("shows empty state when there are no tickets", async () => {
    global.fetch
      .mockResolvedValueOnce({
        json: async () => [],
      })
      .mockResolvedValueOnce({
        json: async () => [],
      });

    render(
      <MemoryRouter>
        <Tickets />
      </MemoryRouter>
    );

    const emptyMessages =
      await screen.findAllByText("No tickets found.");

    expect(emptyMessages.length).toBeGreaterThan(0);
  });
});