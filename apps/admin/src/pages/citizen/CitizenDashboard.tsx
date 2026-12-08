import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";
import { useEmergencyRealtime } from "../../realtime/useEmergencyRealtime";
import { emergencyRealtimeMessages } from "../../types/realtime.types";
import type { EmergencyRealtimeEventName } from "../../types/realtime.types";
function CitizenDashboard() {
  const user = useAuthStore((state) => state.user);
  const [realtimeNotice, setRealtimeNotice] = useState("");
  const handleRealtimeEvent = useCallback((eventName: EmergencyRealtimeEventName) => {
    setRealtimeNotice(emergencyRealtimeMessages[eventName]);
  }, []);
  useEmergencyRealtime(handleRealtimeEvent);
  return <section className="citizen-page"><h1>Welcome, {user?.fullName}</h1><p>Report an emergency and review updates to incidents you have submitted.</p>
    {realtimeNotice && <p className="realtime-update-notice" role="status">{realtimeNotice} View your reports for current status.</p>}
    <div className="citizen-panel"><h2>Need emergency assistance?</h2><p>Submit the incident category, a description, and the location so responders can locate it.</p><Link className="citizen-button" to="/citizen/report">Report an emergency</Link></div>
    <p><Link to="/citizen/emergencies">View your reported emergencies</Link></p>
    {user?.responderApplicationStatus === "pending" && <div className="citizen-panel"><h2>Responder application pending</h2><p>An Admin is reviewing your application. Your account remains a citizen account until approval.</p></div>}
    {user?.responderApplicationStatus === "rejected" && <div className="citizen-panel"><h2>Responder application not approved</h2><p>{user.responderApplicationRejectionReason || "Your application was not approved."}</p></div>}
    {!user?.responderApplicationStatus && <div className="citizen-panel"><h2>Interested in responding?</h2><p>Submit your experience and qualifications for Admin review.</p><Link to="/citizen/apply-responder">Apply to become a responder</Link></div>}
  </section>;
}
export default CitizenDashboard;
