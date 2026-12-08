/// <reference types="@testing-library/jest-dom/vitest" />
import { describe, expect, it, beforeEach } from "vitest";
import { useAuthStore } from "../store/auth.store";

describe("auth store", () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ token: null, user: null, isLoading: false });
  });

  it("sets and clears authentication state", () => {
    useAuthStore.getState().setAuth("token", { _id: "1", fullName: "User", email: "u@example.com", role: "citizen" } as never);
    expect(useAuthStore.getState().token).toBe("token");
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().token).toBeNull();
    expect(localStorage.getItem("rapidresq_token")).toBeNull();
  });
});
