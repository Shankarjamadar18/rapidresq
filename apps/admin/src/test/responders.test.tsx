/// <reference types="@testing-library/jest-dom/vitest" />
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../api/responder", () => ({
  getResponders: vi.fn(async () => ({
    success: true,
    data: [
      {
        _id: "r1",
        fullName: "Busy Responder",
        email: "busy@example.com",
        phone: "123",
        role: "responder",
        availability: "busy",
        location: { type: "Point", coordinates: [1, 2] },
      },
    ],
  })),
  updateResponderAvailability: vi.fn(),
}));

import Responders from "../pages/Responders";

describe("Responders page", () => {
  it("shows a busy responder and disables availability changes", async () => {
    render(<Responders />);
    await waitFor(() => expect(screen.getByText("Busy Responder")).toBeInTheDocument());
    const select = screen.getByRole("combobox");
    expect(select).toBeDisabled();
  });

  it("renders empty state", async () => {
    const { getResponders } = await import("../api/responder");
    (getResponders as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ success: true, data: [] });
    render(<Responders />);
    await waitFor(() => expect(screen.getByText("No responders found.")).toBeInTheDocument());
  });
});
