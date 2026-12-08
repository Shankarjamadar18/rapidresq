import { useRealtimeStatus } from "./useEmergencyRealtime";
import "./realtime.css";

function RealtimeConnectionNotice() {
  const status = useRealtimeStatus();

  if (status === "reconnecting") {
    return <p className="realtime-connection-notice" role="status">Live updates were interrupted. Reconnecting; you can continue using the current data.</p>;
  }

  if (status === "authentication-error") {
    return <p className="realtime-connection-notice realtime-connection-error" role="alert">Your session expired or is no longer authorized. Sign in again to continue.</p>;
  }

  return null;
}

export default RealtimeConnectionNotice;
