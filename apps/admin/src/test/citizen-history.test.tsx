/// <reference types="@testing-library/jest-dom/vitest" />
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

vi.mock("../api/emergency", () => ({
  getEmergencies: vi.fn(),
}));
vi.mock("../../realtime/useEmergencyRealtime", () => ({
  useEmergencyRealtime: vi.fn(),
}));

import CitizenEmergencies from "../pages/citizen/CitizenEmergencies";
import { getEmergencies } from "../api/emergency";

describe("CitizenEmergencies", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows empty state", async () => {
    (getEmergencies as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      success: true,
      data: { emergencies: [], pagination: { page: 1, limit: 100, total: 0, totalPages: 1 } },
    });
    render(<MemoryRouter><CitizenEmergencies /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText(/you have not reported an emergency yet/i)).toBeInTheDocument());
  });

  it("shows records", async () => {
    (getEmergencies as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      success: true,
      data: {
        emergencies: [{ _id: "e1", title: "Fire", description: "desc", category: "fire", status: "pending", priority: 3, reportedBy: "u", location: { type: "Point", coordinates: [1, 2] }, images: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }],
        pagination: { page: 1, limit: 100, total: 1, totalPages: 1 },
      },
    });
    render(<MemoryRouter><CitizenEmergencies /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText("Fire")).toBeInTheDocument());
  });

  it("shows error state", async () => {
    (getEmergencies as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error("history failed"));
    render(<MemoryRouter><CitizenEmergencies /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText(/history failed/i)).toBeInTheDocument());
  });
});
