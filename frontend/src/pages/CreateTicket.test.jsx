import { describe, test, expect, beforeEach, vi } from "vitest";

import {
  render,
  screen,
  fireEvent,
} from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import CreateTicket from "./CreateTicket";

describe("CreateTicket page", () => {
  beforeEach(() => {
    localStorage.clear();

    localStorage.setItem(
      "token",
      "fake-token"
    );

    global.fetch = vi.fn();
  });

  test("renders create ticket form", () => {
    render(
      <MemoryRouter>
        <CreateTicket />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/create new ticket/i)
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/subject/i)
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/description/i)
    ).toBeInTheDocument();
  });

  test("allows typing into form fields", () => {
    render(
      <MemoryRouter>
        <CreateTicket />
      </MemoryRouter>
    );

    const titleInput =
      screen.getByPlaceholderText(/subject/i);

    fireEvent.change(titleInput, {
      target: {
        value: "Login Issue",
      },
    });

    expect(titleInput.value).toBe(
      "Login Issue"
    );
  });

  test("submits ticket form", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: "Ticket created successfully",
      }),
    });

    render(
      <MemoryRouter>
        <CreateTicket />
      </MemoryRouter>
    );

    fireEvent.change(
      screen.getByPlaceholderText(/subject/i),
      {
        target: {
          value: "System Error",
        },
      }
    );

    fireEvent.change(
      screen.getByPlaceholderText(/description/i),
      {
        target: {
          value: "Unable to login",
        },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /create ticket/i,
      })
    );

    expect(global.fetch).toHaveBeenCalled();
  });
});