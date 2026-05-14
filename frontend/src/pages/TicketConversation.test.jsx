import { describe, test, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import TicketConversation from "./TicketConversation";

const renderConversation = () => {
  render(
    <MemoryRouter initialEntries={["/tickets/8/conversation"]}>
      <Routes>
        <Route
          path="/tickets/:id/conversation"
          element={<TicketConversation />}
        />
      </Routes>
    </MemoryRouter>
  );
};

describe("TicketConversation page", () => {
  beforeEach(() => {
    localStorage.clear();
    window.alert = vi.fn();

    localStorage.setItem("token", "fake-token");

    global.fetch = vi.fn();
  });

  test("renders ticket summary and responses for staff", async () => {
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: 10,
        name: "Support Officer",
        role: "support_staff",
      })
    );

    global.fetch
      .mockResolvedValueOnce({
        json: async () => [
          [
            8,
            "Assignment Submission Error",
            "Unable to upload assignment",
            "Academic",
            "High",
            "Open",
            "IT2024@student.uni.au",
          ],
        ],
      })
      .mockResolvedValueOnce({
        json: async () => [
          [
            1,
            8,
            "We will check this issue.",
            10,
            "support_staff",
            "2026-05-13T23:35:58Z",
          ],
        ],
      });

    renderConversation();

    expect(
      await screen.findByText("Assignment Submission Error")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Unable to upload assignment")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Support Service")
    ).toBeInTheDocument();

    expect(
      screen.getByText("We will check this issue.")
    ).toBeInTheDocument();
  });

  test("allows staff to update ticket status", async () => {
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: 10,
        name: "Support Officer",
        role: "support_staff",
      })
    );

    global.fetch
      .mockResolvedValueOnce({
        json: async () => [
          [
            8,
            "Assignment Submission Error",
            "Unable to upload assignment",
            "Academic",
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
          message: "Ticket status updated successfully",
        }),
      })
      .mockResolvedValueOnce({
        json: async () => [
          [
            8,
            "Assignment Submission Error",
            "Unable to upload assignment",
            "Academic",
            "High",
            "In Progress",
            "IT2024@student.uni.au",
          ],
        ],
      })
      .mockResolvedValueOnce({
        json: async () => [],
      });

    renderConversation();

    const statusSelect = await screen.findByDisplayValue("Open");

    fireEvent.change(statusSelect, {
      target: { value: "In Progress" },
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/tickets/8",
        expect.objectContaining({
          method: "PUT",
        })
      );
    });
  });

  test("allows student to close own ticket", async () => {
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: 9,
        name: "Student User",
        role: "student",
      })
    );

    global.fetch
      .mockResolvedValueOnce({
        json: async () => [
          [
            8,
            "Course Registration Problem",
            "Subjects are not visible",
            "Academic",
            "High",
            "Open",
            "IT2024@student.uni.au",
          ],
        ],
      })
      .mockResolvedValueOnce({
        json: async () => [
          [
            1,
            8,
            "Please check again.",
            10,
            "support_staff",
            "2026-05-13T23:35:58Z",
          ],
        ],
      })
      .mockResolvedValueOnce({
        json: async () => ({
          message: "Ticket closed successfully",
        }),
      })
      .mockResolvedValueOnce({
        json: async () => [
          [
            8,
            "Course Registration Problem",
            "Subjects are not visible",
            "Academic",
            "High",
            "Closed",
            "IT2024@student.uni.au",
          ],
        ],
      })
      .mockResolvedValueOnce({
        json: async () => [],
      });

    renderConversation();

    const closeButton = await screen.findByRole("button", {
      name: /close ticket/i,
    });

    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/tickets/8",
        expect.objectContaining({
          method: "PUT",
        })
      );
    });
  });

  test("shows ticket not found message", async () => {
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: 10,
        name: "Support Officer",
        role: "support_staff",
      })
    );

    global.fetch
      .mockResolvedValueOnce({
        json: async () => [],
      })
      .mockResolvedValueOnce({
        json: async () => [],
      });

    renderConversation();

    expect(
      await screen.findByText(/ticket not found/i)
    ).toBeInTheDocument();
  });
});