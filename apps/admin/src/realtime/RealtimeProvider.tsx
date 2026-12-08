import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { connectRealtimeSocket, disconnectRealtimeSocket } from "./socket";
import type { RealtimeSocket } from "./socket";
import { useAuthStore } from "../store/auth.store";
import { RealtimeContext, type RealtimeConnectionStatus } from "./context";

interface RealtimeProviderProps {
  children: ReactNode;
}

export function RealtimeProvider({ children }: RealtimeProviderProps) {
  const token = useAuthStore((state) => state.token);
  const userId = useAuthStore((state) => state.user?.id);
  const role = useAuthStore((state) => state.user?.role);
  const isLoading = useAuthStore((state) => state.isLoading);
  const logout = useAuthStore((state) => state.logout);
  const [socket, setSocket] = useState<RealtimeSocket | null>(null);
  const [status, setStatus] = useState<RealtimeConnectionStatus>("disconnected");
  const authenticationFailed = useRef(false);

  useEffect(() => {
    if (!token || !userId || !role || isLoading) {
      disconnectRealtimeSocket();
      setSocket(null);
      setStatus(authenticationFailed.current ? "authentication-error" : "disconnected");
      return;
    }

    authenticationFailed.current = false;
    const nextSocket = connectRealtimeSocket(token);
    setSocket(nextSocket);
    setStatus(nextSocket.connected ? "connected" : "connecting");

    const onConnect = () => setStatus("connected");
    const onDisconnect = () => {
      if (authenticationFailed.current) return;
      setStatus(nextSocket.active ? "reconnecting" : "disconnected");
    };
    const onConnectError = (error: Error) => {
      if (error.message === "Authentication failed") {
        authenticationFailed.current = true;
        setStatus("authentication-error");
        disconnectRealtimeSocket(nextSocket);
        setSocket(null);
        logout();
        return;
      }

      setStatus("reconnecting");
    };
    const onReconnectAttempt = () => setStatus("reconnecting");

    nextSocket.on("connect", onConnect);
    nextSocket.on("disconnect", onDisconnect);
    nextSocket.on("connect_error", onConnectError);
    nextSocket.io.on("reconnect_attempt", onReconnectAttempt);
    nextSocket.connect();

    return () => {
      nextSocket.off("connect", onConnect);
      nextSocket.off("disconnect", onDisconnect);
      nextSocket.off("connect_error", onConnectError);
      nextSocket.io.off("reconnect_attempt", onReconnectAttempt);
      disconnectRealtimeSocket(nextSocket);
    };
  }, [isLoading, logout, role, token, userId]);

  return <RealtimeContext.Provider value={{ socket, status }}>{children}</RealtimeContext.Provider>;
}
