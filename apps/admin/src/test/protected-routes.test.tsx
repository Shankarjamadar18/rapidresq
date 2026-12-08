/// <reference types="@testing-library/jest-dom/vitest" />
import { render, screen } from "@testing-library/react";
import { describe, expect, it, beforeEach } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import ProtectedRoute from "../routes/ProtectedRoute";

describe("ProtectedRoute", () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ token: null, user: null, isLoading: false });
  });

  it("redirects unauthenticated users to login", () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<div>Admin</div>} />
          </Route>
          <Route path="/login" element={<div>Login</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText("Login")).toBeInTheDocument();
  });

  it("allows admin access", () => {
    useAuthStore.setState({ token: "t", user: { id: "1", fullName: "A", email: "a@x.com", phone: "1", role: "admin", isVerified: true }, isLoading: false });
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<div>Admin</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("redirects citizen away from admin route", () => {
    useAuthStore.setState({ token: "t", user: { id: "2", fullName: "C", email: "c@x.com", phone: "2", role: "citizen", isVerified: true }, isLoading: false });
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<div>Admin</div>} />
          </Route>
          <Route path="/citizen" element={<div>Citizen</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText("Citizen")).toBeInTheDocument();
  });

  it("shows loading state", () => {
    useAuthStore.setState({ token: "t", user: null, isLoading: true });
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<div>Admin</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText(/checking your session/i)).toBeInTheDocument();
  });
});
