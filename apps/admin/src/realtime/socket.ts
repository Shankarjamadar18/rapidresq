import { io, type Socket } from "socket.io-client";
import type { EmergencyRealtimeServerEvents } from "../types/realtime.types";

interface ClientToServerEvents {
  [event: string]: (...args: never[]) => void;
}

export type RealtimeSocket = Socket<EmergencyRealtimeServerEvents, ClientToServerEvents>;

let activeSocket: RealtimeSocket | null = null;
let activeToken: string | null = null;

function getSocketOrigin(): string {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
  return apiBaseUrl
    ? new URL(apiBaseUrl, window.location.origin).origin
    : window.location.origin;
}

export function connectRealtimeSocket(token: string): RealtimeSocket {
  if (activeSocket && activeToken === token) return activeSocket;

  disconnectRealtimeSocket();
  activeToken = token;
  activeSocket = io(getSocketOrigin(), {
    autoConnect: false,
    auth: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000,
  });

  return activeSocket;
}

export function disconnectRealtimeSocket(socket?: RealtimeSocket): void {
  if (!activeSocket) {
    socket?.disconnect();
    return;
  }

  if (socket && activeSocket !== socket) {
    socket.disconnect();
    return;
  }

  activeSocket.disconnect();
  activeSocket = null;
  activeToken = null;
}
