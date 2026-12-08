import { useContext, useEffect } from "react";
import { RealtimeContext } from "./context";
import { emergencyRealtimeEventNames } from "../types/realtime.types";
import type { EmergencyRealtimeEventName, EmergencyRealtimePayload } from "../types/realtime.types";

export function useRealtimeStatus() {
  return useContext(RealtimeContext).status;
}

export function useEmergencyRealtime(
  handler: (eventName: EmergencyRealtimeEventName, payload: EmergencyRealtimePayload) => void,
): void {
  const socket = useContext(RealtimeContext).socket;

  useEffect(() => {
    if (!socket) return;

    const listeners = emergencyRealtimeEventNames.map((eventName) => {
      const listener = (payload: EmergencyRealtimePayload) => handler(eventName, payload);
      socket.on(eventName, listener);
      return { eventName, listener };
    });

    return () => {
      for (const { eventName, listener } of listeners) socket.off(eventName, listener);
    };
  }, [handler, socket]);
}
