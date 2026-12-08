/// <reference types="@testing-library/jest-dom/vitest" />
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useEmergencyRealtime } from "../realtime/useEmergencyRealtime";
import { RealtimeContext } from "../realtime/context";
import { createElement, type ReactNode } from "react";

describe("useEmergencyRealtime", () => {
  it("registers and cleans up listeners", () => {
    const socket = { on: vi.fn(), off: vi.fn() };
    const wrapper = ({ children }: { children: unknown }) =>
      createElement(RealtimeContext.Provider, { value: { socket, status: "connected" } as never }, children as ReactNode);
    const { unmount } = renderHook(() => useEmergencyRealtime(vi.fn()), { wrapper });
    const registered = socket.on.mock.calls.length;
    expect(registered).toBeGreaterThan(0);
    unmount();
    expect(socket.off.mock.calls.length).toBe(registered);
  });
});
