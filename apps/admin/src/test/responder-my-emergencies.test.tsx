/// <reference types="@testing-library/jest-dom/vitest" />
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../hooks/useMyEmergencies", () => ({
  useMyEmergencies: () => ({
    emergencies: [],
    loading: false,
    error: null,
    success: null,
    realtimeNotice: null,
    submittingEmergencyId: null,
    refresh: vi.fn(),
    runAction: vi.fn(),
    clearFeedback: vi.fn(),
  }),
}));

import MyEmergencies from "../pages/responder/MyEmergencies";

describe("MyEmergencies", () => {
  it("shows empty state", () => {
    render(<MyEmergencies />);
    expect(screen.getByText(/no emergencies are currently assigned/i)).toBeInTheDocument();
  });
});
