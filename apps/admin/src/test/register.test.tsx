/// <reference types="@testing-library/jest-dom/vitest" />
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

vi.mock("../api/auth", () => ({
  registerCitizen: vi.fn(),
}));

import Register from "../pages/Register";
import { registerCitizen } from "../api/auth";
import { useAuthStore } from "../store/auth.store";

describe("Register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useAuthStore.setState({ token: null, user: null, isLoading: false });
  });

  it("renders required fields", () => {
    render(<MemoryRouter><Register /></MemoryRouter>);
    expect(screen.getByLabelText(/full name/i)).toBeRequired();
    expect(screen.getByLabelText(/email/i)).toBeRequired();
    expect(screen.getByLabelText(/phone/i)).toBeRequired();
    expect(screen.getByLabelText(/password/i)).toBeRequired();
  });

  it("registers successfully", async () => {
    (registerCitizen as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: { token: "token", user: { _id: "1", fullName: "Citizen", email: "c@example.com", role: "citizen" } },
    });
    render(<MemoryRouter><Register /></MemoryRouter>);
    await userEvent.type(screen.getByLabelText(/full name/i), "Citizen User");
    await userEvent.type(screen.getByLabelText(/email/i), "c@example.com");
    await userEvent.type(screen.getByLabelText(/phone/i), "1234567890");
    await userEvent.type(screen.getByLabelText(/password/i), "password");
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));
    await waitFor(() => expect(useAuthStore.getState().token).toBe("token"));
  });

  it("shows error on registration failure", async () => {
    (registerCitizen as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error("registration failed"));
    render(<MemoryRouter><Register /></MemoryRouter>);
    await userEvent.type(screen.getByLabelText(/full name/i), "Citizen User");
    await userEvent.type(screen.getByLabelText(/email/i), "c@example.com");
    await userEvent.type(screen.getByLabelText(/phone/i), "1234567890");
    await userEvent.type(screen.getByLabelText(/password/i), "password");
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));
    await waitFor(() => expect(screen.getByText(/registration failed/i)).toBeInTheDocument());
  });
});
