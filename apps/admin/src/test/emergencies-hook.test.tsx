/// <reference types="@testing-library/jest-dom/vitest" />
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../api/emergency", () => ({
  getEmergencies: vi.fn(),
}));

import { useEmergencies } from "../hooks/useEmergencies";
import { getEmergencies } from "../api/emergency";

describe("useEmergencies", () => {
  beforeEach(() => vi.clearAllMocks());

  it("loads records", async () => {
    (getEmergencies as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      success: true,
      data: { emergencies: [{ _id: "e1", title: "Fire", description: "d", category: "fire", status: "pending", priority: 1, reportedBy: "u", location: { type: "Point", coordinates: [1, 2] }, images: [], createdAt: "2024-01-01", updatedAt: "2024-01-01" }], pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } },
    });
    const { result } = renderHook(() => useEmergencies());
    await waitFor(() => expect(result.current.emergencies).toHaveLength(1));
  });

  it("handles empty state", async () => {
    (getEmergencies as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      success: true,
      data: { emergencies: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } },
    });
    const { result } = renderHook(() => useEmergencies());
    await waitFor(() => expect(result.current.emergencies).toHaveLength(0));
  });

  it("handles error state", async () => {
    (getEmergencies as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error("load failed"));
    const { result } = renderHook(() => useEmergencies());
    await waitFor(() => expect(result.current.error).toBeTruthy());
  });
});
