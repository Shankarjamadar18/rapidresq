/// <reference types="@testing-library/jest-dom/vitest" />
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

vi.mock("../api/auth", () => ({
  login: vi.fn(),
}));

import Login from "../pages/Login";
import { login } from "../api/auth";
import { useAuthStore } from "../store/auth.store";

describe("Login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useAuthStore.setState({ token: null, user: null, isLoading: false });
  });

  it("renders required fields", () => {
    render(<MemoryRouter><Login /></MemoryRouter>);
    expect(screen.getByLabelText(/email/i)).toBeRequired();
    expect(screen.getByLabelText(/password/i)).toBeRequired();
  });

  it("shows error on failed login", async () => {
    (login as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error("bad"));
    render(<MemoryRouter><Login /></MemoryRouter>);
    await userEvent.type(screen.getByLabelText(/email/i), "a@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password");
    await userEvent.click(screen.getByRole("button", { name: /login/i }));
    await waitFor(() => expect(screen.getByText(/bad/i)).toBeInTheDocument());
  });

  it("logs in successfully", async () => {
    (login as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: { token: "token", user: { _id: "1", fullName: "Admin", email: "a@example.com", role: "admin" } },
    });
    render(<MemoryRouter><Login /></MemoryRouter>);
    await userEvent.type(screen.getByLabelText(/email/i), "a@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password");
    await userEvent.click(screen.getByRole("button", { name: /login/i }));
    await waitFor(() => expect(useAuthStore.getState().token).toBe("token"));
  });
});
