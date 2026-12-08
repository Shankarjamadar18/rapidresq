import { createContext } from "react";
import type { RealtimeSocket } from "./socket";

export type RealtimeConnectionStatus = "disconnected" | "connecting" | "connected" | "reconnecting" | "authentication-error";

interface RealtimeContextValue {
  socket: RealtimeSocket | null;
  status: RealtimeConnectionStatus;
}

export const RealtimeContext = createContext<RealtimeContextValue>({
  socket: null,
  status: "disconnected",
});
