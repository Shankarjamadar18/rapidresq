/// <reference types="@testing-library/jest-dom/vitest" />
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../hooks/useDashboard", () => ({
  useDashboard: () => ({
    dashboard: {
      totalEmergencies: 1,
      pending: 1,
      inProgress: 0,
      completed: 0,
      accepted: 0,
      cancelled: 0,
      totalResponders: 1,
      availableResponders: 1,
      busyResponders: 0,
      recentEmergencies: [],
    },
    analytics: { categoryStats: [], statusStats: [], monthlyEmergencies: [] },
    loading: false,
    error: null,
    refresh: vi.fn(),
  }),
}));

vi.mock("../hooks/useEmergencies", () => ({
  useEmergencies: () => ({ emergencies: [], loading: false, error: null }),
}));

vi.mock("../hooks/useResponders", () => ({
  useResponders: () => ({ responders: [], loading: false, error: null, refresh: vi.fn() }),
}));

vi.mock("../realtime/context", () => ({
  RealtimeContext: { _currentValue: { socket: null, status: "disconnected" } },
}));

vi.mock("@vis.gl/react-google-maps", () => ({
  APIProvider: ({ children }: { children: unknown }) => children,
  Map: ({ children }: { children: unknown }) => children,
  AdvancedMarker: ({ children }: { children: unknown }) => children,
  Pin: () => null,
}));

import Dashboard from "../pages/Dashboard";

describe("Dashboard", () => {
  it("renders primary sections", () => {
    render(<Dashboard />);
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Total Emergencies")).toBeInTheDocument();
  });
});
