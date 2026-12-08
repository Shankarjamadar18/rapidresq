/// <reference types="@testing-library/jest-dom/vitest" />
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

vi.mock("../api/emergency", () => ({
  createEmergency: vi.fn(),
}));

import CitizenReport from "../pages/citizen/CitizenReport";
import { createEmergency } from "../api/emergency";

describe("CitizenReport", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders required fields", () => {
    render(<MemoryRouter><CitizenReport /></MemoryRouter>);
    expect(screen.getByLabelText(/short title/i)).toBeRequired();
    expect(screen.getByLabelText(/what happened/i)).toBeRequired();
    expect(screen.getByLabelText(/latitude/i)).toBeRequired();
    expect(screen.getByLabelText(/longitude/i)).toBeRequired();
  });

  it("submits successfully", async () => {
    (createEmergency as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ data: { _id: "e1" } });
    render(<MemoryRouter><CitizenReport /></MemoryRouter>);
    await userEvent.type(screen.getByLabelText(/short title/i), "Fire in building");
    await userEvent.type(screen.getByLabelText(/what happened/i), "Smoke visible from second floor");
    await userEvent.type(screen.getByLabelText(/latitude/i), "12.97");
    await userEvent.type(screen.getByLabelText(/longitude/i), "77.59");
    await userEvent.click(screen.getByRole("button", { name: /submit emergency report/i }));
    await waitFor(() => expect(createEmergency).toHaveBeenCalled());
  });


  it("shows API failure", async () => {
    (createEmergency as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error("submission failed"));
    render(<MemoryRouter><CitizenReport /></MemoryRouter>);
    await userEvent.type(screen.getByLabelText(/short title/i), "Fire in building");
    await userEvent.type(screen.getByLabelText(/what happened/i), "Smoke visible from second floor");
    await userEvent.type(screen.getByLabelText(/latitude/i), "12.97");
    await userEvent.type(screen.getByLabelText(/longitude/i), "77.59");
    await userEvent.click(screen.getByRole("button", { name: /submit emergency report/i }));
    await waitFor(() => expect(screen.getByText(/submission failed/i)).toBeInTheDocument());
  });
});
